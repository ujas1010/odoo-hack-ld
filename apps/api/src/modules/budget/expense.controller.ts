import type { Request, Response } from "express";
import { asyncHandler } from "../../lib/async-handler.js";
import { sendCreated, sendOk } from "../../lib/response.js";
import { AppError } from "../../middleware/error-handler.js";
import { httpStatus } from "../../constants/http.js";
import {
  createExpenseService,
  deleteExpenseService,
  listExpensesService,
  updateExpenseService,
} from "./expense.service.js";

export const listExpensesHandler = asyncHandler(
  async (req: Request, res: Response) => {
    const tripId = Array.isArray(req.params.tripId)
      ? req.params.tripId[0]
      : req.params.tripId;
    if (!tripId) {
      throw new AppError("Trip ID is required.", httpStatus.badRequest);
    }
    const expenses = await listExpensesService(req.user!.sub, tripId);
    return sendOk(res, expenses);
  },
);

export const createExpenseHandler = asyncHandler(
  async (req: Request, res: Response) => {
    const tripId = Array.isArray(req.params.tripId)
      ? req.params.tripId[0]
      : req.params.tripId;
    if (!tripId) {
      throw new AppError("Trip ID is required.", httpStatus.badRequest);
    }
    const expense = await createExpenseService(req.user!.sub, tripId, req.body);
    return sendCreated(res, expense, "Expense recorded successfully.");
  },
);

export const updateExpenseHandler = asyncHandler(
  async (req: Request, res: Response) => {
    const tripId = Array.isArray(req.params.tripId)
      ? req.params.tripId[0]
      : req.params.tripId;
    const expenseId = Array.isArray(req.params.expenseId)
      ? req.params.expenseId[0]
      : req.params.expenseId;

    if (!tripId || !expenseId) {
      throw new AppError(
        "Trip ID and Expense ID are required.",
        httpStatus.badRequest,
      );
    }

    const updated = await updateExpenseService(
      req.user!.sub,
      tripId,
      expenseId,
      req.body,
    );
    return sendOk(res, updated, "Expense updated successfully.");
  },
);

export const deleteExpenseHandler = asyncHandler(
  async (req: Request, res: Response) => {
    const tripId = Array.isArray(req.params.tripId)
      ? req.params.tripId[0]
      : req.params.tripId;
    const expenseId = Array.isArray(req.params.expenseId)
      ? req.params.expenseId[0]
      : req.params.expenseId;

    if (!tripId || !expenseId) {
      throw new AppError(
        "Trip ID and Expense ID are required.",
        httpStatus.badRequest,
      );
    }

    const result = await deleteExpenseService(req.user!.sub, tripId, expenseId);
    return sendOk(res, result);
  },
);
