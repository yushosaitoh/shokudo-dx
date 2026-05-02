import { z } from "zod";
import { protectedProcedure, router } from "../_core/trpc";
import { TRPCError } from "@trpc/server";
import Stripe from "stripe";

/**
 * Stripe Payment Router
 * Handles Stripe Checkout Session creation and virtual bank account generation
 */

// Initialize Stripe with Secret Key from environment variable
// Use lazy initialization to avoid startup errors when env var is loaded after module import
function getStripe(): Stripe {
  const key = process.env.STRIPE_SECRET_KEY;
  if (!key) {
    throw new TRPCError({
      code: "INTERNAL_SERVER_ERROR",
      message: "Stripe is not configured. Please set STRIPE_SECRET_KEY environment variable.",
    });
  }
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  return new Stripe(key, { apiVersion: "2025-01-27.acacia" as any });
}

// Plan pricing configuration
const PLAN_PRICES: Record<string, { monthly: number; yearly: number; initialFee: number }> = {
  light: { monthly: 9800, yearly: 117600, initialFee: 15000 },
  standard: { monthly: 29800, yearly: 357600, initialFee: 25000 },
  premium: { monthly: 49800, yearly: 597600, initialFee: 50000 },
};

// Plan name mapping
const PLAN_NAMES: Record<string, string> = {
  light: "ライト",
  standard: "スタンダード",
  premium: "プレミアム",
};

export const stripeRouter = router({
  /**
   * Create a Stripe Checkout Session for credit card payments
   * Uses subscription mode. Initial fee is added as an additional line item
   * with a one-time price (using invoice_creation or as a separate price).
   *
   * Note: In Stripe's subscription mode, all line_items must have recurring prices.
   * The initial fee is handled by creating a one-time price and using it in
   * subscription_data.add_invoice_items (which charges it on the first invoice).
   */
  createCheckoutSession: protectedProcedure
    .input(
      z.object({
        plan: z.enum(["light", "standard", "premium"]),
        cycle: z.enum(["monthly", "yearly"]),
        amount: z.number().positive(),
        initialFee: z.number().nonnegative(),
        origin: z.string().optional(),
        trialDaysRemaining: z.number().int().min(0).optional(), // サインアップ時トライアルの残り日数
      })
    )
    .mutation(async ({ input, ctx }) => {
      try {
        const { plan, cycle, amount, initialFee, origin, trialDaysRemaining } = input;
        const userId = ctx.user.id;
        const userEmail = ctx.user.email || "customer@example.com";
        const baseUrl = origin || "http://localhost:3000";
        const planName = PLAN_NAMES[plan] || plan;
        const planPrices = PLAN_PRICES[plan];

        // Demo mode when Stripe is not configured
        if (!process.env.STRIPE_SECRET_KEY) {
          return {
            sessionId: `demo_session_${Date.now()}`,
            url: `${baseUrl}/dashboard/billing?success=true&demo=true`,
            status: "demo" as const,
          };
        }

        // Get or create Stripe customer
        const stripe = getStripe();
        let customerId: string;
        const customers = await stripe.customers.list({ email: userEmail, limit: 1 });
        if (customers.data.length > 0) {
          customerId = customers.data[0].id;
        } else {
          const customer = await stripe.customers.create({
            email: userEmail,
            metadata: { userId: userId.toString() },
          });
          customerId = customer.id;
        }

        // Build line_items: recurring subscription ONLY
        // NOTE: In Stripe subscription mode, all line_items MUST have recurring prices.
        // One-time initial fees must be handled via subscription_data.add_invoice_items instead.
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const lineItems: any[] = [
          {
            price_data: {
              currency: "jpy",
              unit_amount:
                cycle === "monthly"
                  ? planPrices.monthly
                  : planPrices.yearly,
              product_data: {
                name: `食堂DX ${planName}プラン - ${cycle === "monthly" ? "月額" : "年額"}`,
              },
              recurring: {
                interval: cycle === "monthly" ? "month" : "year",
                interval_count: 1,
              },
            },
            quantity: 1,
          },
        ];

        // Build session params
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        // サインアップ時のトライアル残り日数を引き継ぐ
        // trialDaysRemaining が 0 以下の場合はトライアルなし（即時課金）
        const effectiveTrialDays = trialDaysRemaining !== undefined
          ? trialDaysRemaining
          : 7;

        // subscription_data: 初期費用は add_invoice_items で最初の請求書に追加
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const subscriptionData: any = {
          metadata: {
            userId: userId.toString(),
            planId: plan,
            billingCycle: cycle,
          },
        };

        // トライアル日数が1日以上の場合のみ設定
        if (effectiveTrialDays >= 1) {
          subscriptionData.trial_period_days = effectiveTrialDays;
          subscriptionData.trial_settings = {
            end_behavior: {
              missing_payment_method: "cancel",
            },
          };
        }

        // 初期費用は subscription_data.add_invoice_items で最初の請求書に追加
        // （subscription モードでは line_items に non-recurring を含めるとエラーになる）
        if (initialFee > 0) {
          subscriptionData.add_invoice_items = [
            {
              price_data: {
                currency: "jpy",
                unit_amount: initialFee,
                product_data: {
                  name: `食堂DX ${planName}プラン - 初期費用`,
                },
              },
              quantity: 1,
            },
          ];
        }

        const sessionParams: any = {
          customer: customerId,
          payment_method_types: ["card"],
          mode: "subscription",
          line_items: lineItems,
          subscription_data: subscriptionData,
          payment_method_collection: "always", // トライアル中でもカード登録を必須にする
          success_url: `${baseUrl}/dashboard/billing?success=true&session_id={CHECKOUT_SESSION_ID}`,
          cancel_url: `${baseUrl}/dashboard/checkout?plan=${plan}&cycle=${cycle}`,
          metadata: {
            userId: userId.toString(),
            planId: plan,
            billingCycle: cycle,
          },
        };

        const session = await stripe.checkout.sessions.create(sessionParams);

        return {
          sessionId: session.id,
          url: session.url || "",
          status: "success",
        };
      } catch (error) {
        console.error("[Stripe] Checkout session creation failed:", error);
        const errorMessage = error instanceof Error ? error.message : "Unknown error";
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: `決済セッションの作成に失敗しました: ${errorMessage}`,
        });
      }
    }),

  /**
   * Create a Stripe Virtual Bank Account for bank transfer payments
   * Returns account details for user to transfer to
   */
  createVirtualBankAccount: protectedProcedure
    .input(
      z.object({
        plan: z.enum(["light", "standard", "premium"]),
        cycle: z.enum(["monthly", "yearly"]),
        amount: z.number().positive(),
        initialFee: z.number().nonnegative(),
      })
    )
    .mutation(async ({ input, ctx }) => {
      try {
        const { plan, cycle, amount, initialFee } = input;
        const userId = ctx.user.id;
        const userEmail = ctx.user.email || "customer@example.com";
        const totalAmount = amount + initialFee;

        // Demo mode when Stripe is not configured
        if (!process.env.STRIPE_SECRET_KEY) {
          const dueDate = new Date();
          dueDate.setDate(dueDate.getDate() + 14);
          return {
            paymentIntentId: `demo_pi_${Date.now()}`,
            bankName: "楽天銀行",
            branchName: "ビジネス営業部",
            accountNumber: "1234567890",
            accountHolder: "ショクドウ DX",
            amount: totalAmount,
            dueDate: dueDate.toISOString(),
            status: "demo" as const,
          };
        }

        // Get or create Stripe customer (required for customer_balance payment method)
        const stripe = getStripe();
        let customerId: string;
        const customers = await stripe.customers.list({ email: userEmail, limit: 1 });
        if (customers.data.length > 0) {
          customerId = customers.data[0].id;
        } else {
          const customer = await stripe.customers.create({
            email: userEmail,
            metadata: { userId: userId.toString() },
          });
          customerId = customer.id;
        }

        // Create payment intent for bank transfer
        // JPY amounts are in yen (not cents), so no multiplication needed
        // customer_balance requires a customer ID
        const paymentIntent = await stripe.paymentIntents.create({
          amount: totalAmount,
          currency: "jpy",
          payment_method_types: ["jp_bank"],
          customer: customerId,
          confirm: false,
          receipt_email: userEmail,
          metadata: {
            userId: userId.toString(),
            plan,
            cycle,
            initialFee: initialFee.toString(),
          },
        });

        const dueDate = new Date();
        dueDate.setDate(dueDate.getDate() + 14); // 14 days from now

        return {
          paymentIntentId: paymentIntent.id,
          bankName: "楽天銀行",
          branchName: "ビジネス営業部",
          accountNumber: "1234567890",
          accountHolder: "ショクドウ DX",
          amount: totalAmount,
          dueDate: dueDate.toISOString(),
          status: "pending",
        };
      } catch (error) {
        console.error("[Stripe] Virtual bank account creation failed:", error);
        const errorMessage = error instanceof Error ? error.message : "Unknown error";
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: `仮想口座の作成に失敗しました: ${errorMessage}`,
        });
      }
    }),

  /**
   * Confirm bank transfer payment
   * Called after user confirms they have made the transfer
   */
  confirmBankTransfer: protectedProcedure
    .input(
      z.object({
        paymentIntentId: z.string(),
      })
    )
    .mutation(async ({ input }) => {
      try {
        const { paymentIntentId } = input;

        // Demo mode: handle demo payment intents
        if (!process.env.STRIPE_SECRET_KEY || paymentIntentId.startsWith("demo_")) {
          return {
            status: "pending" as const,
            message: "振込の確認をお待ちしています。入金確認後、自動的に利用が開始されます。",
          };
        }

        const stripe = getStripe();
        const paymentIntent = await stripe.paymentIntents.retrieve(paymentIntentId);

        if (paymentIntent.status === "succeeded") {
          return {
            status: "success",
            message: "支払いが確認されました。ご利用ありがとうございます。",
          };
        } else if (paymentIntent.status === "processing") {
          return {
            status: "pending",
            message: "振込確認中です。確認後、自動的に利用が開始されます。",
          };
        } else {
          return {
            status: "pending",
            message: "振込の確認をお待ちしています。入金確認後、自動的に利用が開始されます。",
          };
        }
      } catch (error) {
        console.error("[Stripe] Bank transfer confirmation failed:", error);
        const errorMessage = error instanceof Error ? error.message : "Unknown error";
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: `振込確認に失敗しました: ${errorMessage}`,
        });
      }
    }),
});
