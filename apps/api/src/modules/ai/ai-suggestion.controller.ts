import type { Request, Response } from "express";
import { asyncHandler } from "../../lib/async-handler.js";
import { sendOk } from "../../lib/response.js";
import { AppError } from "../../middleware/error-handler.js";
import { httpStatus } from "../../constants/http.js";
import { generateAiSuggestionsService } from "./ai-suggestion.service.js";

export const generateAiSuggestionsHandler = asyncHandler(
  async (req: Request, res: Response) => {
    const tripId = Array.isArray(req.params.tripId)
      ? req.params.tripId[0]
      : req.params.tripId;
    if (!tripId) {
      throw new AppError("Trip ID is required.", httpStatus.badRequest);
    }
    const suggestions = await generateAiSuggestionsService(
      req.user!.sub,
      tripId,
      req.body,
    );
    return sendOk(res, suggestions);
  },
);
