import type { Request, Response } from "express";
import { asyncHandler } from "../../lib/async-handler.js";
import { sendOk } from "../../lib/response.js";
import { getDashboardSummaryService } from "./dashboard.service.js";

export const dashboardSummaryController = asyncHandler(
  async (req: Request, res: Response) => {
    const userId = req.user!.sub;
    const userName = req.user?.name;
    const summary = await getDashboardSummaryService(userId, userName);
    return sendOk(res, summary);
  },
);
