import type { Request, Response } from "express";
import { activityListQuerySchema } from "./activity.schema.js";
import { asyncHandler } from "../../lib/async-handler.js";
import { sendOk } from "../../lib/response.js";
import { AppError } from "../../middleware/error-handler.js";
import { httpStatus } from "../../constants/http.js";
import {
  getActivityByIdService,
  getActivityCategoriesService,
  listActivitiesService,
} from "./activity.service.js";

export const listActivitiesHandler = asyncHandler(
  async (req: Request, res: Response) => {
    const query = activityListQuerySchema.parse(req.query);
    const result = await listActivitiesService(query);
    return sendOk(res, result);
  },
);

export const getActivityByIdHandler = asyncHandler(
  async (req: Request, res: Response) => {
    const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
    if (!id) {
      throw new AppError(
        "Activity ID parameter is required.",
        httpStatus.badRequest,
      );
    }
    const activity = await getActivityByIdService(id);
    return sendOk(res, activity);
  },
);

export const getActivityCategoriesHandler = asyncHandler(
  async (_req: Request, res: Response) => {
    const categories = await getActivityCategoriesService();
    return sendOk(res, categories);
  },
);
