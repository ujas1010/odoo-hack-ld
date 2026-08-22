import type { Request, Response } from "express";
import { asyncHandler } from "../../lib/async-handler.js";
import { sendOk } from "../../lib/response.js";
import { AppError } from "../../middleware/error-handler.js";
import { httpStatus } from "../../constants/http.js";
import { getBudgetSummaryService } from "./budget.service.js";

export const getBudgetSummaryHandler = asyncHandler(
  async (req: Request, res: Response) => {
    const tripId = Array.isArray(req.params.tripId)
      ? req.params.tripId[0]
      : req.params.tripId;
    if (!tripId) {
      throw new AppError("Trip ID is required.", httpStatus.badRequest);
    }
    const targetQuery = req.query.target;
    const budgetTarget =
      targetQuery !== undefined && targetQuery !== ""
        ? Number(targetQuery)
        : undefined;

    const summary = await getBudgetSummaryService(
      req.user!.sub,
      tripId,
      budgetTarget,
    );
    return sendOk(res, summary);
  },
);
