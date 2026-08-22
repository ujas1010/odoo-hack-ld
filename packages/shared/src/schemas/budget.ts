import { z } from "zod";

export const categoryCostBreakdownSchema = z.object({
  transport: z.number(),
  accommodation: z.number(),
  meals: z.number(),
  activities: z.number(),
  other: z.number(),
});

export const budgetSummarySchema = z.object({
  tripId: z.string(),
  tripName: z.string(),
  total: z.number(),
  byCategory: categoryCostBreakdownSchema,
  categoryPercentages: categoryCostBreakdownSchema,
  perDayAverage: z.number(),
  durationDays: z.number(),
  expensesCount: z.number(),
  plannedActivitiesCost: z.number(),
  manualExpensesCost: z.number(),
  overBudget: z.boolean(),
  budgetTarget: z.number().nullable(),
});

export type CategoryCostBreakdown = z.infer<typeof categoryCostBreakdownSchema>;
export type BudgetSummary = z.infer<typeof budgetSummarySchema>;
