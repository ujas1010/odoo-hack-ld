import { httpStatus } from "../../constants/http.js";
import { db } from "../../lib/db.js";
import { AppError } from "../../middleware/error-handler.js";
import type { BudgetSummary, CategoryCostBreakdown } from "./expense.schema.js";

export async function getBudgetSummaryService(
  userId: string,
  tripId: string,
  budgetTarget?: number,
): Promise<BudgetSummary> {
  const trip = await db.trip.findUnique({
    where: { id: tripId },
    include: {
      expenses: true,
      plannedItems: {
        select: {
          cost: true,
        },
      },
    },
  });

  if (!trip) {
    throw new AppError("Trip not found.", httpStatus.notFound);
  }

  if (trip.ownerId !== userId && trip.visibility !== "public") {
    throw new AppError(
      "You do not have permission to view budget for this trip.",
      httpStatus.forbidden,
    );
  }

  // 1. Calculate manual expense totals by category
  let transport = 0;
  let accommodation = 0;
  let meals = 0;
  let manualActivities = 0;
  let other = 0;

  for (const exp of trip.expenses) {
    const amount = Number(exp.amount);
    switch (exp.category) {
      case "transport":
        transport += amount;
        break;
      case "accommodation":
        accommodation += amount;
        break;
      case "meals":
        meals += amount;
        break;
      case "activities":
        manualActivities += amount;
        break;
      case "other":
      default:
        other += amount;
        break;
    }
  }

  // 2. Calculate scheduled planned activities cost
  let plannedActivitiesCost = 0;
  for (const item of trip.plannedItems) {
    plannedActivitiesCost += Number(item.cost);
  }

  // Activities category includes both scheduled planned activities and manual activity expenses
  const activitiesTotal = manualActivities + plannedActivitiesCost;
  const manualExpensesCost =
    transport + accommodation + meals + manualActivities + other;
  const total = transport + accommodation + meals + activitiesTotal + other;

  const byCategory: CategoryCostBreakdown = {
    transport: Math.round(transport * 100) / 100,
    accommodation: Math.round(accommodation * 100) / 100,
    meals: Math.round(meals * 100) / 100,
    activities: Math.round(activitiesTotal * 100) / 100,
    other: Math.round(other * 100) / 100,
  };

  const categoryPercentages: CategoryCostBreakdown = {
    transport:
      total > 0 ? Math.round((byCategory.transport / total) * 1000) / 10 : 0,
    accommodation:
      total > 0
        ? Math.round((byCategory.accommodation / total) * 1000) / 10
        : 0,
    meals: total > 0 ? Math.round((byCategory.meals / total) * 1000) / 10 : 0,
    activities:
      total > 0 ? Math.round((byCategory.activities / total) * 1000) / 10 : 0,
    other: total > 0 ? Math.round((byCategory.other / total) * 1000) / 10 : 0,
  };

  const durationDays = Math.max(
    1,
    Math.ceil(
      (trip.endDate.getTime() - trip.startDate.getTime()) /
        (1000 * 60 * 60 * 24),
    ) + 1,
  );

  const perDayAverage = Math.round((total / durationDays) * 100) / 100;
  const target = budgetTarget !== undefined ? budgetTarget : null;
  const overBudget = target !== null ? total > target : false;

  return {
    tripId: trip.id,
    tripName: trip.name,
    total: Math.round(total * 100) / 100,
    byCategory,
    categoryPercentages,
    perDayAverage,
    durationDays,
    expensesCount: trip.expenses.length,
    plannedActivitiesCost: Math.round(plannedActivitiesCost * 100) / 100,
    manualExpensesCost: Math.round(manualExpensesCost * 100) / 100,
    overBudget,
    budgetTarget: target,
  };
}
