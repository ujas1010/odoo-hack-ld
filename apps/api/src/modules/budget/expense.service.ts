import { ExpenseCategory } from "@prisma/client";
import { httpStatus } from "../../constants/http.js";
import { db } from "../../lib/db.js";
import { AppError } from "../../middleware/error-handler.js";
import type {
  CreateExpenseInput,
  UpdateExpenseInput,
} from "./expense.schema.js";

export async function listExpensesService(userId: string, tripId: string) {
  const trip = await db.trip.findUnique({
    where: { id: tripId },
  });

  if (!trip) {
    throw new AppError("Trip not found.", httpStatus.notFound);
  }

  if (trip.ownerId !== userId && trip.visibility !== "public") {
    throw new AppError(
      "You do not have permission to view expenses for this trip.",
      httpStatus.forbidden,
    );
  }

  const expenses = await db.expense.findMany({
    where: { tripId },
    orderBy: [{ date: "desc" }, { createdAt: "desc" }],
  });

  return expenses.map((e) => ({
    ...e,
    amount: Number(e.amount),
  }));
}

export async function createExpenseService(
  userId: string,
  tripId: string,
  payload: CreateExpenseInput,
) {
  const trip = await db.trip.findUnique({
    where: { id: tripId },
  });

  if (!trip) {
    throw new AppError("Trip not found.", httpStatus.notFound);
  }

  if (trip.ownerId !== userId) {
    throw new AppError(
      "You do not have permission to record expenses for this trip.",
      httpStatus.forbidden,
    );
  }

  const date = payload.date ? new Date(payload.date) : null;

  const expense = await db.expense.create({
    data: {
      tripId,
      category: payload.category as ExpenseCategory,
      amount: payload.amount,
      date,
      note: payload.note?.trim() ?? null,
    },
  });

  return {
    ...expense,
    amount: Number(expense.amount),
  };
}

export async function updateExpenseService(
  userId: string,
  tripId: string,
  expenseId: string,
  payload: UpdateExpenseInput,
) {
  const trip = await db.trip.findUnique({
    where: { id: tripId },
  });

  if (!trip) {
    throw new AppError("Trip not found.", httpStatus.notFound);
  }

  if (trip.ownerId !== userId) {
    throw new AppError(
      "You do not have permission to modify this trip.",
      httpStatus.forbidden,
    );
  }

  const expense = await db.expense.findUnique({
    where: { id: expenseId },
  });

  if (!expense || expense.tripId !== tripId) {
    throw new AppError("Expense not found on this trip.", httpStatus.notFound);
  }

  const updated = await db.expense.update({
    where: { id: expenseId },
    data: {
      ...(payload.category
        ? { category: payload.category as ExpenseCategory }
        : {}),
      ...(payload.amount !== undefined ? { amount: payload.amount } : {}),
      ...(payload.date !== undefined
        ? { date: payload.date ? new Date(payload.date) : null }
        : {}),
      ...(payload.note !== undefined
        ? { note: payload.note?.trim() ?? null }
        : {}),
    },
  });

  return {
    ...updated,
    amount: Number(updated.amount),
  };
}

export async function deleteExpenseService(
  userId: string,
  tripId: string,
  expenseId: string,
) {
  const trip = await db.trip.findUnique({
    where: { id: tripId },
  });

  if (!trip) {
    throw new AppError("Trip not found.", httpStatus.notFound);
  }

  if (trip.ownerId !== userId) {
    throw new AppError(
      "You do not have permission to delete expenses from this trip.",
      httpStatus.forbidden,
    );
  }

  const expense = await db.expense.findUnique({
    where: { id: expenseId },
  });

  if (!expense || expense.tripId !== tripId) {
    throw new AppError("Expense not found on this trip.", httpStatus.notFound);
  }

  await db.expense.delete({
    where: { id: expenseId },
  });

  return { message: "Expense deleted successfully." };
}
