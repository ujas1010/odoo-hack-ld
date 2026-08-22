import type { Request, Response } from "express";
import { asyncHandler } from "../../lib/async-handler.js";
import { sendCreated, sendOk } from "../../lib/response.js";
import { AppError } from "../../middleware/error-handler.js";
import { httpStatus } from "../../constants/http.js";
import {
  addStopService,
  deleteStopService,
  listStopsService,
  reorderStopsService,
  updateStopService,
} from "./stop.service.js";

export const listStopsHandler = asyncHandler(
  async (req: Request, res: Response) => {
    const tripId = Array.isArray(req.params.tripId)
      ? req.params.tripId[0]
      : req.params.tripId;
    if (!tripId) {
      throw new AppError("Trip ID is required.", httpStatus.badRequest);
    }
    const stops = await listStopsService(req.user!.sub, tripId);
    return sendOk(res, stops);
  },
);

export const addStopHandler = asyncHandler(
  async (req: Request, res: Response) => {
    const tripId = Array.isArray(req.params.tripId)
      ? req.params.tripId[0]
      : req.params.tripId;
    if (!tripId) {
      throw new AppError("Trip ID is required.", httpStatus.badRequest);
    }
    const stop = await addStopService(req.user!.sub, tripId, req.body);
    return sendCreated(res, stop, "Stop added to trip successfully.");
  },
);

export const updateStopHandler = asyncHandler(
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
    const updated = await updateStopService(
      req.user!.sub,
      tripId,
      stopId,
      req.body,
    );
    return sendOk(res, updated, "Stop updated successfully.");
  },
);

export const deleteStopHandler = asyncHandler(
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
    const result = await deleteStopService(req.user!.sub, tripId, stopId);
    return sendOk(res, result);
  },
);

export const reorderStopsHandler = asyncHandler(
  async (req: Request, res: Response) => {
    const tripId = Array.isArray(req.params.tripId)
      ? req.params.tripId[0]
      : req.params.tripId;
    if (!tripId) {
      throw new AppError("Trip ID is required.", httpStatus.badRequest);
    }
    const result = await reorderStopsService(req.user!.sub, tripId, req.body);
    return sendOk(res, result, "Stops reordered successfully.");
  },
);
