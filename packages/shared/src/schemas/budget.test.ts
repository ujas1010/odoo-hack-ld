import { describe, expect, it } from "vitest";
import { createExpenseSchema, expenseCategoryEnum } from "./expense";
import { budgetSummarySchema } from "./budget";

describe("Budget & Expense Schemas", () => {
  it("should validate allowed expense categories", () => {
    const validCategories = [
      "transport",
      "accommodation",
      "meals",
      "activities",
      "other",
    ];

    for (const cat of validCategories) {
      const parsed = expenseCategoryEnum.safeParse(cat);
      expect(parsed.success).toBe(true);
    }

    const invalid = expenseCategoryEnum.safeParse("shopping_spree");
    expect(invalid.success).toBe(false);
  });

  it("should reject negative expense amounts", () => {
    const invalid = {
      category: "meals",
      amount: -15.5,
    };

    const parsed = createExpenseSchema.safeParse(invalid);
    expect(parsed.success).toBe(false);
  });

  it("should validate full budget summary structure", () => {
    const summary = {
      tripId: "trip_123",
      tripName: "European Tour",
      total: 1250.5,
      byCategory: {
        transport: 300,
        accommodation: 500,
        meals: 250,
        activities: 150.5,
        other: 50,
      },
      categoryPercentages: {
        transport: 24,
        accommodation: 40,
        meals: 20,
        activities: 12,
        other: 4,
      },
      perDayAverage: 125.05,
      durationDays: 10,
      expensesCount: 8,
      plannedActivitiesCost: 150.5,
      manualExpensesCost: 1100,
      overBudget: false,
      budgetTarget: 2000,
    };

    const parsed = budgetSummarySchema.safeParse(summary);
    expect(parsed.success).toBe(true);
  });
});
