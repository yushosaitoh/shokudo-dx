import type { Express, Request, Response } from "express";
import {
  getSubscriptionByStripeCustomerId,
  upsertSubscription,
} from "../db";

function getStripeInstance() {
  const key = process.env.STRIPE_SECRET_KEY;
  if (!key) {
    console.warn("[Stripe Webhook] STRIPE_SECRET_KEY not set, webhook verification disabled");
    return null;
  }
  const Stripe = require("stripe");
  return new Stripe(key, { apiVersion: "2025-01-27.acacia" });
}

const PLAN_LIMITS: Record<string, number> = {
  light: 30,
  standard: 100,
  premium: -1,
  enterprise: 99999,
};

function getPlanIdFromAmount(amount: number): string {
  if (amount <= 0) return "light";
  if (amount <= 9800) return "light";
  if (amount <= 29800) return "standard";
  if (amount <= 49800) return "premium";
  return "enterprise";
}

// Middleware to capture raw body for Stripe signature verification
function rawBodyMiddleware(req: Request, res: Response, next: Function) {
  let data = "";
  req.setEncoding("utf8");
  req.on("data", (chunk) => { data += chunk; });
  req.on("end", () => {
    (req as any).rawBody = data;
    try { req.body = JSON.parse(data); } catch { req.body = {}; }
    next();
  });
}

async function findUserIdByStripeCustomerId(customerId: string): Promise<number | null> {
  const sub = await getSubscriptionByStripeCustomerId(customerId);
  return sub ? sub.userId : null;
}

/**
 * Stripe Webhook Handler
 * Processes Stripe events for subscription management
 */
export function registerStripeWebhook(app: Express) {
  app.post("/api/webhooks/stripe", rawBodyMiddleware, async (req: Request, res: Response) => {
    const signature = req.headers["stripe-signature"] as string;
    const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;
    const stripe = getStripeInstance();

    let event: any;
    try {
      if (stripe && webhookSecret && signature) {
        event = stripe.webhooks.constructEvent((req as any).rawBody, signature, webhookSecret);
      } else {
        event = req.body;
        console.log("[Stripe Webhook] Signature verification skipped (dev mode)");
      }
    } catch (err: any) {
      console.error("[Stripe Webhook] Signature verification failed:", err.message);
      res.status(400).send(`Webhook Error: ${err.message}`);
      return;
    }

    console.log(`[Stripe Webhook] Event: ${event.type}`);

    try {
      switch (event.type) {
        case "checkout.session.completed":
          await handleCheckoutSessionCompleted(event.data.object);
          break;
        case "customer.subscription.created":
        case "customer.subscription.updated":
          await handleSubscriptionUpdated(event.data.object);
          break;
        case "customer.subscription.deleted":
          await handleSubscriptionDeleted(event.data.object);
          break;
        case "invoice.payment_succeeded":
          await handleInvoicePaymentSucceeded(event.data.object);
          break;
        case "invoice.payment_failed":
          await handleInvoicePaymentFailed(event.data.object);
          break;
        case "payment_intent.succeeded":
          await handlePaymentIntentSucceeded(event.data.object);
          break;
        default:
          console.log(`[Stripe Webhook] Unhandled event: ${event.type}`);
      }
      res.json({ received: true });
    } catch (error) {
      console.error("[Stripe Webhook] Error processing event:", error);
      res.status(500).send(`Webhook processing error: ${error}`);
    }
  });
}

async function handleCheckoutSessionCompleted(session: any) {
  console.log(`[Stripe] Checkout session completed: ${session.id}`);
  const customerId = session.customer as string;
  const subscriptionId = session.subscription as string;
  const metadata = session.metadata ?? {};
  const planId = metadata.planId ?? "standard";
  const billingCycle = metadata.billingCycle ?? "monthly";
  const userId = metadata.userId ? parseInt(metadata.userId) : null;

  let targetUserId = userId;
  if (!targetUserId && customerId) {
    targetUserId = await findUserIdByStripeCustomerId(customerId);
  }
  if (!targetUserId) {
    console.warn("[Stripe Webhook] Could not find user for session:", session.id);
    return;
  }

  // トライアル中のサブスクリプションは trialing ステータスで保存する
  // Stripeの subscription.statusは customer.subscription.created イベントでも取得できるが、
  // checkout.session.completed 時点ではまだ subscription オブジェクトが展開されていない場合もあるため
  // トライアル期間は customer.subscription.created/updated イベントで正確に上書きされる
  const initialStatus = session.subscription ? "trialing" : "active";
  const trialEndMs = session.subscription_data?.trial_end
    ? session.subscription_data.trial_end * 1000
    : null;

  await upsertSubscription(targetUserId, {
    stripeCustomerId: customerId,
    stripeSubscriptionId: subscriptionId,
    planId: planId as any,
    status: initialStatus as any,
    billingCycle: billingCycle as any,
    monthlyInvoiceLimit: PLAN_LIMITS[planId] ?? 200,
    ...(trialEndMs ? { currentPeriodEnd: trialEndMs } : {}),
  });
  console.log(`[Stripe] Subscription ${initialStatus} for user ${targetUserId}: ${planId}`);
}

async function handleSubscriptionUpdated(subscription: any) {
  console.log(`[Stripe] Subscription updated: ${subscription.id}`);
  const customerId = subscription.customer as string;
  const userId = await findUserIdByStripeCustomerId(customerId);
  if (!userId) return;

  const priceAmount = subscription.items?.data?.[0]?.price?.unit_amount ?? 0;
  const planId = subscription.metadata?.planId ?? getPlanIdFromAmount(priceAmount);
  const statusMap: Record<string, string> = {
    active: "active", trialing: "trialing", past_due: "past_due",
    canceled: "canceled", unpaid: "unpaid", incomplete: "inactive",
    incomplete_expired: "inactive", paused: "inactive",
  };

  await upsertSubscription(userId, {
    stripeCustomerId: customerId,
    stripeSubscriptionId: subscription.id,
    planId: planId as any,
    status: (statusMap[subscription.status] ?? "inactive") as any,
    billingCycle: (subscription.metadata?.billingCycle ?? "monthly") as any,
    currentPeriodStart: subscription.current_period_start * 1000,
    currentPeriodEnd: subscription.current_period_end * 1000,
    cancelAtPeriodEnd: subscription.cancel_at_period_end ? 1 : 0,
    monthlyInvoiceLimit: PLAN_LIMITS[planId] ?? 200,
  });
}

async function handleSubscriptionDeleted(subscription: any) {
  console.log(`[Stripe] Subscription deleted: ${subscription.id}`);
  const customerId = subscription.customer as string;
  const userId = await findUserIdByStripeCustomerId(customerId);
  if (!userId) return;
  await upsertSubscription(userId, {
    status: "canceled", planId: "light", monthlyInvoiceLimit: 30, cancelAtPeriodEnd: 0,
  });
}

async function handleInvoicePaymentSucceeded(invoice: any) {
  console.log(`[Stripe] Invoice payment succeeded: ${invoice.id}`);
  const customerId = invoice.customer as string;
  const subscriptionId = invoice.subscription as string;
  if (!subscriptionId) return;
  const userId = await findUserIdByStripeCustomerId(customerId);
  if (!userId) return;
  await upsertSubscription(userId, {
    status: "active", stripeCustomerId: customerId, stripeSubscriptionId: subscriptionId,
  });
}

async function handleInvoicePaymentFailed(invoice: any) {
  console.log(`[Stripe] Invoice payment failed: ${invoice.id}`);
  const customerId = invoice.customer as string;
  const userId = await findUserIdByStripeCustomerId(customerId);
  if (!userId) return;
  await upsertSubscription(userId, { status: "past_due" });
}

/**
 * Handle payment_intent.succeeded event
 * This event is triggered when a payment intent succeeds (including bank transfers)
 * For bank transfers (jp_bank), this confirms the payment has been received
 *
 * Note: This is primarily for bank transfer confirmations. Credit card payments
 * are typically handled by invoice.payment_succeeded. However, we process this
 * event as a safety net to ensure subscription activation.
 */
async function handlePaymentIntentSucceeded(paymentIntent: any) {
  console.log(`[Stripe] Payment intent succeeded: ${paymentIntent.id}`);

  // Only process payment intents with a customer
  const customerId = paymentIntent.customer as string;
  if (!customerId) {
    console.log("[Stripe Webhook] Skipping payment_intent without customer ID");
    return;
  }

  // Find user by Stripe customer ID
  const userId = await findUserIdByStripeCustomerId(customerId);
  if (!userId) {
    console.warn(`[Stripe Webhook] Could not find user for payment_intent: ${paymentIntent.id}`);
    return;
  }

  // Verify this is a valid payment intent (has amount and payment method)
  if (!paymentIntent.amount || paymentIntent.amount <= 0) {
    console.log(`[Stripe Webhook] Skipping payment_intent with invalid amount: ${paymentIntent.amount}`);
    return;
  }

  // Get subscription info from metadata if available
  const metadata = paymentIntent.metadata ?? {};
  const planId = metadata.planId ?? "standard";
  const billingCycle = metadata.billingCycle ?? "monthly";

  // Update subscription status to active when payment intent succeeds
  // This handles both credit card and bank transfer payments
  await upsertSubscription(userId, {
    status: "active",
    stripeCustomerId: customerId,
    planId: planId as any,
    billingCycle: billingCycle as any,
    monthlyInvoiceLimit: PLAN_LIMITS[planId] ?? 200,
  });
  console.log(`[Stripe] Payment intent succeeded for user ${userId}: ${planId}`);
}
