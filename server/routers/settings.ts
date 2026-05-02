import { z } from "zod";
import { protectedProcedure, router } from "../_core/trpc";
import { getShopProfile, upsertShopProfile } from "../db";

export const settingsRouter = router({
  // Get shop profile
  getProfile: protectedProcedure
    .query(async ({ ctx }) => {
      const profile = await getShopProfile(ctx.user.id);
      if (!profile) {
        // Return defaults based on user info
        return {
          shopName: ctx.user.name ?? "",
          ownerName: ctx.user.name ?? "",
          email: ctx.user.email ?? "",
          phone: "",
          address: "",
          businessType: "",
          fiscalMonthStart: 1,
        };
      }
      return profile;
    }),

  // Update shop profile
  updateProfile: protectedProcedure
    .input(z.object({
      shopName: z.string().min(1).max(255),
      ownerName: z.string().max(255).optional(),
      email: z.string().email().max(320).optional(),
      phone: z.string().max(32).optional(),
      address: z.string().max(500).optional(),
      businessType: z.string().max(64).optional(),
      fiscalMonthStart: z.number().min(1).max(12).optional(),
    }))
    .mutation(async ({ ctx, input }) => {
      return upsertShopProfile(ctx.user.id, input);
    }),
});
