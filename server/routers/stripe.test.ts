import { describe, expect, it } from "vitest";
import { appRouter } from "../routers";
import type { TrpcContext } from "../_core/context";
import type { User } from "../../drizzle/schema";

function createAuthContext(): TrpcContext {
  const user: User = {
    id: 1,
    openId: "test-user",
    email: "test@example.com",
    name: "Test User",
    loginMethod: "manus",
    role: "user",
    createdAt: new Date(),
    updatedAt: new Date(),
    lastSignedIn: new Date(),
  };

  const ctx: TrpcContext = {
    user,
    req: {
      protocol: "https",
      headers: {},
    } as TrpcContext["req"],
    res: {
      clearCookie: () => {},
    } as TrpcContext["res"],
  };

  return ctx;
}

describe("stripe router", () => {
  describe("createCheckoutSession", () => {
    it("should create a checkout session for credit card payment", async () => {
      const ctx = createAuthContext();
      const caller = appRouter.createCaller(ctx);

      const result = await caller.stripe.createCheckoutSession({
        plan: "standard",
        cycle: "monthly",
        amount: 29800,
        initialFee: 25000,
      });

      expect(result).toHaveProperty("sessionId");
      expect(result).toHaveProperty("url");
      expect(result.status).toBe("demo");
    });

    it("should reject invalid plan", async () => {
      const ctx = createAuthContext();
      const caller = appRouter.createCaller(ctx);

      try {
        await caller.stripe.createCheckoutSession({
          plan: "invalid" as any,
          cycle: "monthly",
          amount: 29800,
          initialFee: 25000,
        });
        expect.fail("Should have thrown an error");
      } catch (error: any) {
        expect(error.code).toBe("BAD_REQUEST");
      }
    });
  });

  describe("createVirtualBankAccount", () => {
    it("should create a virtual bank account for bank transfer", async () => {
      const ctx = createAuthContext();
      const caller = appRouter.createCaller(ctx);

      const result = await caller.stripe.createVirtualBankAccount({
        plan: "standard",
        cycle: "monthly",
        amount: 29800,
        initialFee: 25000,
      });

      expect(result).toHaveProperty("paymentIntentId");
      expect(result).toHaveProperty("bankName");
      expect(result).toHaveProperty("accountNumber");
      expect(result).toHaveProperty("amount");
      expect(result).toHaveProperty("dueDate");
      expect(result.bankName).toBe("楽天銀行");
      expect(result.amount).toBe(54800); // 29800 + 25000
      expect(result.status).toBe("demo");
    });

    it("should calculate correct total amount", async () => {
      const ctx = createAuthContext();
      const caller = appRouter.createCaller(ctx);

      const result = await caller.stripe.createVirtualBankAccount({
        plan: "light",
        cycle: "monthly",
        amount: 9800,
        initialFee: 15000,
      });

      expect(result.amount).toBe(24800); // 9800 + 15000
    });
  });

  describe("confirmBankTransfer", () => {
    it("should confirm bank transfer payment", async () => {
      const ctx = createAuthContext();
      const caller = appRouter.createCaller(ctx);

      const result = await caller.stripe.confirmBankTransfer({
        paymentIntentId: "demo_pi_123456",
      });

      expect(result).toHaveProperty("status");
      expect(result).toHaveProperty("message");
      expect(result.status).toBe("pending");
    });
  });
});
