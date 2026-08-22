import type { Request, Response } from "express";
import { asyncHandler } from "../../lib/async-handler.js";
import { sendCreated, sendOk } from "../../lib/response.js";
import { AppError } from "../../middleware/error-handler.js";
import { httpStatus } from "../../constants/http.js";
import {
  addPlannedActivityService,
  batchImportItineraryService,
  deletePlannedActivityService,
  listPlannedActivitiesService,
  reorderPlannedActivitiesService,
  updatePlannedActivityService,
} from "./planned-activity.service.js";

export const listPlannedActivitiesHandler = asyncHandler(
  async (req: Request, res: Response) => {
    const tripId = Array.isArray(req.params.tripId)
      ? req.params.tripId[0]
      : req.params.tripId;
    const stopId = Array.isArray(req.params.stopId)
      ? req.params.stopId[0]
      : req.params.stopId;
    if (!tripId || !stopId) {
      throw new AppError(
        "Trip ID and Stop ID are required.",
        httpStatus.badRequest,
      );
    }
    const items = await listPlannedActivitiesService(
      req.user!.sub,
      tripId,
      stopId,
    );
    return sendOk(res, items);
  },
);

export const addPlannedActivityHandler = asyncHandler(
  async (req: Request, res: Response) => {
    const tripId = Array.isArray(req.params.tripId)
      ? req.params.tripId[0]
      : req.params.tripId;
    const stopId = Array.isArray(req.params.stopId)
      ? req.params.stopId[0]
      : req.params.stopId;
    if (!tripId || !stopId) {
      throw new AppError(
        "Trip ID and Stop ID are required.",
        httpStatus.badRequest,
      );
    }
    const planned = await addPlannedActivityService(
      req.user!.sub,
      tripId,
      stopId,
      req.body,
    );
    return sendCreated(res, planned, "Activity scheduled successfully.");
  },
);

export const updatePlannedActivityHandler = asyncHandler(
  async (req: Request, res: Response) => {
    const tripId = Array.isArray(req.params.tripId)
      ? req.params.tripId[0]
      : req.params.tripId;
    const stopId = Array.isArray(req.params.stopId)
      ? req.params.stopId[0]
      : req.params.stopId;
    const plannedActivityId = Array.isArray(req.params.plannedActivityId)
      ? req.params.plannedActivityId[0]
      : req.params.plannedActivityId;

    if (!tripId || !stopId || !plannedActivityId) {
      throw new AppError(
        "Trip ID, Stop ID, and Planned Activity ID are required.",
        httpStatus.badRequest,
      );
    }

    const updated = await updatePlannedActivityService(
      req.user!.sub,
      tripId,
      stopId,
      plannedActivityId,
      req.body,
    );
    return sendOk(res, updated, "Planned activity updated successfully.");
  },
);

export const deletePlannedActivityHandler = asyncHandler(
  async (req: Request, res: Response) => {
    const tripId = Array.isArray(req.params.tripId)
      ? req.params.tripId[0]
      : req.params.tripId;
    const stopId = Array.isArray(req.params.stopId)
      ? req.params.stopId[0]
      : req.params.stopId;
    const plannedActivityId = Array.isArray(req.params.plannedActivityId)
      ? req.params.plannedActivityId[0]
      : req.params.plannedActivityId;

    if (!tripId || !stopId || !plannedActivityId) {
      throw new AppError(
        "Trip ID, Stop ID, and Planned Activity ID are required.",
        httpStatus.badRequest,
      );
    }

    const result = await deletePlannedActivityService(
      req.user!.sub,
      tripId,
      stopId,
      plannedActivityId,
    );
    return sendOk(res, result);
  },
);

export const reorderPlannedActivitiesHandler = asyncHandler(
  async (req: Request, res: Response) => {
    const tripId = Array.isArray(req.params.tripId)
      ? req.params.tripId[0]
      : req.params.tripId;
    const stopId = Array.isArray(req.params.stopId)
      ? req.params.stopId[0]
      : req.params.stopId;
    if (!tripId || !stopId) {
      throw new AppError(
        "Trip ID and Stop ID are required.",
        httpStatus.badRequest,
      );
    }
    const result = await reorderPlannedActivitiesService(
      req.user!.sub,
      tripId,
      stopId,
      req.body,
    );
    return sendOk(res, result, "Planned activities reordered successfully.");
  },
);

export const batchImportItineraryHandler = asyncHandler(
  async (req: Request, res: Response) => {
    const tripId = Array.isArray(req.params.tripId)
      ? req.params.tripId[0]
      : req.params.tripId;
    if (!tripId) {
      throw new AppError("Trip ID is required.", httpStatus.badRequest);
    }
    const result = await batchImportItineraryService(
      req.user!.sub,
      tripId,
      req.body,
    );
    return sendOk(res, result, "Batch itinerary items processed.");
  },
);
