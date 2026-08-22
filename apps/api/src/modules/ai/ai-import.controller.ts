import type { Request, Response } from "express";
import { asyncHandler } from "../../lib/async-handler.js";
import { sendCreated } from "../../lib/response.js";
import { importAiItineraryService } from "./ai-import.service.js";

export const importAiItineraryHandler = asyncHandler(
  async (req: Request, res: Response) => {
    const itinerary = await importAiItineraryService(req.user!.sub, req.body);
    return sendCreated(res, itinerary, "AI itinerary imported successfully.");
  },
);
