import { z } from "zod";
import { protectedProcedure, router } from "../_core/trpc";
import { getInvoiceStats, getMonthlyTrend } from "../db";

export const statsRouter = router({
  // Monthly stats with category breakdown
  monthly: protectedProcedure
    .input(z.object({
      year: z.number().min(2020).max(2030),
      month: z.number().min(1).max(12),
    }))
    .query(async ({ ctx, input }) => {
      const stats = await getInvoiceStats(ctx.user.id, input.year, input.month);

      const totalAmount = stats.monthRows.reduce((sum, r) => sum + parseFloat(r.total ?? "0"), 0);
      const totalCount = stats.monthRows.reduce((sum, r) => sum + (r.count ?? 0), 0);
      const prevTotal = parseFloat(stats.prevRows.total ?? "0");
      const prevCount = stats.prevRows.count ?? 0;

      const changeRate = prevTotal > 0
        ? Math.round(((totalAmount - prevTotal) / prevTotal) * 100)
        : 0;

      const allCounts = Object.fromEntries(
        stats.allRows.map(r => [r.status, r.count])
      );

      return {
        year: input.year,
        month: input.month,
        totalAmount,
        totalCount,
        prevTotalAmount: prevTotal,
        prevTotalCount: prevCount,
        changeRate,
        categoryBreakdown: stats.monthRows.map(r => ({
          category: r.category,
          total: parseFloat(r.total ?? "0"),
          count: r.count,
        })),
        allTimeCounts: {
          completed: allCounts.completed ?? 0,
          processing: allCounts.processing ?? 0,
          failed: allCounts.failed ?? 0,
          pending: allCounts.pending ?? 0,
          total: Object.values(allCounts).reduce((a, b) => a + b, 0),
        },
      };
    }),

  // Monthly trend for charts (last N months)
  trend: protectedProcedure
    .input(z.object({
      months: z.number().min(1).max(24).default(6),
    }).optional())
    .query(async ({ ctx, input }) => {
      const rows = await getMonthlyTrend(ctx.user.id, input?.months ?? 6);
      return rows.map(r => ({
        month: r.month,
        total: parseFloat(r.total ?? "0"),
        count: r.count,
      }));
    }),

  // Dashboard overview stats
  overview: protectedProcedure
    .query(async ({ ctx }) => {
      const now = new Date();
      const year = now.getFullYear();
      const month = now.getMonth() + 1;

      const stats = await getInvoiceStats(ctx.user.id, year, month);
      const trend = await getMonthlyTrend(ctx.user.id, 6);

      const totalAmount = stats.monthRows.reduce((sum, r) => sum + parseFloat(r.total ?? "0"), 0);
      const totalCount = stats.monthRows.reduce((sum, r) => sum + (r.count ?? 0), 0);
      const prevTotal = parseFloat(stats.prevRows.total ?? "0");
      const changeRate = prevTotal > 0
        ? Math.round(((totalAmount - prevTotal) / prevTotal) * 100)
        : 0;

      const allCounts = Object.fromEntries(
        stats.allRows.map(r => [r.status, r.count])
      );

      return {
        currentMonth: { year, month },
        totalAmount,
        totalCount,
        changeRate,
        allTimeCounts: {
          completed: allCounts.completed ?? 0,
          processing: allCounts.processing ?? 0,
          failed: allCounts.failed ?? 0,
          pending: allCounts.pending ?? 0,
          total: Object.values(allCounts).reduce((a, b) => a + b, 0),
        },
        categoryBreakdown: stats.monthRows.map(r => ({
          category: r.category,
          total: parseFloat(r.total ?? "0"),
          count: r.count,
        })),
        trend: trend.map(r => ({
          month: r.month,
          total: parseFloat(r.total ?? "0"),
          count: r.count,
        })),
      };
    }),
});
