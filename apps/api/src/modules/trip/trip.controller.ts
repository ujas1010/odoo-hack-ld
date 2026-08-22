import type { Request, Response } from "express";
import type { DuplicateTripInput, TripListQuery } from "@template/shared";
import { asyncHandler } from "../../lib/async-handler.js";
import { sendCreated, sendOk } from "../../lib/response.js";
import { AppError } from "../../middleware/error-handler.js";
import { httpStatus } from "../../constants/http.js";
import {
  createTripService,
  deleteTripService,
  duplicateTripService,
  generateShareSlugService,
  getFullItineraryService,
  getPublicTripBySlugService,
  getTripByIdService,
  getTripSummaryService,
  listTripsService,
  revokeShareSlugService,
  updateTripService,
} from "./trip.service.js";

export const createTripHandler = asyncHandler(
  async (req: Request, res: Response) => {
    const trip = await createTripService(req.user!.sub, req.body);
    return sendCreated(res, trip, "Trip created successfully.");
  },
);

export const listTripsHandler = asyncHandler(
  async (req: Request, res: Response) => {
    const result = await listTripsService(
      req.user!.sub,
      req.query as unknown as TripListQuery,
    );
    return sendOk(res, result);
  },
);

export const getTripByIdHandler = asyncHandler(
  async (req: Request, res: Response) => {
    const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
    if (!id) {
      throw new AppError(
        "Trip ID parameter is required.",
        httpStatus.badRequest,
      );
    }
    const trip = await getTripByIdService(req.user!.sub, id);
    return sendOk(res, trip);
  },
);

export const getFullItineraryHandler = asyncHandler(
  async (req: Request, res: Response) => {
    const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
    if (!id) {
      throw new AppError(
        "Trip ID parameter is required.",
        httpStatus.badRequest,
      );
    }
    const itinerary = await getFullItineraryService(req.user!.sub, id);
    return sendOk(res, itinerary);
  },
);

export const updateTripHandler = asyncHandler(
  async (req: Request, res: Response) => {
    const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
    if (!id) {
      throw new AppError(
        "Trip ID parameter is required.",
        httpStatus.badRequest,
      );
    }
    const updated = await updateTripService(req.user!.sub, id, req.body);
    return sendOk(res, updated, "Trip updated successfully.");
  },
);

export const deleteTripHandler = asyncHandler(
  async (req: Request, res: Response) => {
    const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
    if (!id) {
      throw new AppError(
        "Trip ID parameter is required.",
        httpStatus.badRequest,
      );
    }
    const result = await deleteTripService(req.user!.sub, id);
    return sendOk(res, result);
  },
);

export const getTripSummaryHandler = asyncHandler(
  async (req: Request, res: Response) => {
    const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
    if (!id) {
      throw new AppError(
        "Trip ID parameter is required.",
        httpStatus.badRequest,
      );
    }
    const summary = await getTripSummaryService(req.user!.sub, id);
    return sendOk(res, summary);
  },
);

export const generateShareLinkHandler = asyncHandler(
  async (req: Request, res: Response) => {
    const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
    if (!id) {
      throw new AppError(
        "Trip ID parameter is required.",
        httpStatus.badRequest,
      );
    }
    const shareLink = await generateShareSlugService(req.user!.sub, id);
    return sendOk(res, shareLink, "Share link generated successfully.");
  },
);

export const revokeShareLinkHandler = asyncHandler(
  async (req: Request, res: Response) => {
    const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
    if (!id) {
      throw new AppError(
        "Trip ID parameter is required.",
        httpStatus.badRequest,
      );
    }
    const result = await revokeShareSlugService(req.user!.sub, id);
    return sendOk(res, result);
  },
);

export const getPublicTripBySlugHandler = asyncHandler(
  async (req: Request, res: Response) => {
    const slug = Array.isArray(req.params.slug)
      ? req.params.slug[0]
      : req.params.slug;
    if (!slug) {
      throw new AppError("Share slug is required.", httpStatus.badRequest);
    }
    const trip = await getPublicTripBySlugService(slug);
    return sendOk(res, trip);
  },
);

export const duplicateTripHandler = asyncHandler(
  async (req: Request, res: Response) => {
    const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
    if (!id) {
      throw new AppError(
        "Source trip ID parameter is required.",
        httpStatus.badRequest,
      );
    }
    const clonedTrip = await duplicateTripService(
      req.user!.sub,
      id,
      req.body as DuplicateTripInput,
    );
    return sendCreated(
      res,
      clonedTrip,
      "Trip copied to your account successfully.",
    );
  },
);
