import { z } from "zod";
import { protectedProcedure, router } from "../_core/trpc";
import { getSubscription, upsertSubscription } from "../db";

const PLAN_LIMITS: Record<string, number> = {
  light: 30,
  standard: 100,
  premium: -1,
  enterprise: 99999,
};

export const subscriptionsRouter = router({
  // Get current subscription
  get: protectedProcedure
    .query(async ({ ctx }) => {
      const sub = await getSubscription(ctx.user.id);
      if (!sub) {
        // Return default light plan
        return {
          planId: "light" as const,
          status: "active" as const,
          billingCycle: "monthly" as const,
          monthlyInvoiceLimit: 30,
          currentPeriodEnd: null,
          cancelAtPeriodEnd: false,
          stripeCustomerId: null,
          stripeSubscriptionId: null,
        };
      }
      return {
        ...sub,
        cancelAtPeriodEnd: sub.cancelAtPeriodEnd === 1,
      };
    }),

  // Get plan info
  getPlanInfo: protectedProcedure
    .query(async ({ ctx }) => {
      const sub = await getSubscription(ctx.user.id);
      const planId = sub?.planId ?? "light";
      return {
        planId,
        status: sub?.status ?? "active",
        monthlyInvoiceLimit: PLAN_LIMITS[planId] ?? 30,
        billingCycle: sub?.billingCycle ?? "monthly",
        currentPeriodEnd: sub?.currentPeriodEnd ?? null,
        cancelAtPeriodEnd: (sub?.cancelAtPeriodEnd ?? 0) === 1,
      };
    }),

  // Update subscription (called after Stripe webhook or manual update)
  update: protectedProcedure
    .input(z.object({
      planId: z.enum(["light", "standard", "premium", "enterprise"]).optional(),
      status: z.enum(["active", "inactive", "trialing", "past_due", "canceled", "unpaid"]).optional(),
      billingCycle: z.enum(["monthly", "yearly"]).optional(),
      stripeCustomerId: z.string().optional(),
      stripeSubscriptionId: z.string().optional(),
      currentPeriodStart: z.number().optional(),
      currentPeriodEnd: z.number().optional(),
      cancelAtPeriodEnd: z.boolean().optional(),
    }))
    .mutation(async ({ ctx, input }) => {
      const data: any = { ...input };
      if (input.cancelAtPeriodEnd !== undefined) {
        data.cancelAtPeriodEnd = input.cancelAtPeriodEnd ? 1 : 0;
      }
      if (input.planId) {
        data.monthlyInvoiceLimit = PLAN_LIMITS[input.planId] ?? 30;
      }
      return upsertSubscription(ctx.user.id, data);
    }),
});
