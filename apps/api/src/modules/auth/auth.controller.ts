import type { Request, Response } from "express";
import { asyncHandler } from "../../lib/async-handler.js";
import { sendCreated, sendOk } from "../../lib/response.js";
import { AppError } from "../../middleware/error-handler.js";
import { httpStatus } from "../../constants/http.js";
import {
  changePasswordService,
  deleteAccountService,
  getMeService,
  getSavedDestinationsService,
  loginService,
  signupService,
  toggleSavedDestinationService,
  updateProfileService,
} from "./auth.service.js";

export const signupHandler = asyncHandler(
  async (req: Request, res: Response) => {
    const result = await signupService(req.body);
    return sendCreated(res, result, "Account registered successfully.");
  },
);

export const loginHandler = asyncHandler(
  async (req: Request, res: Response) => {
    const result = await loginService(req.body);
    return sendOk(res, result, "Authenticated successfully.");
  },
);

export const meHandler = asyncHandler(async (req: Request, res: Response) => {
  const user = await getMeService(req.user!.sub);
  return sendOk(res, user);
});

export const updateProfileHandler = asyncHandler(
  async (req: Request, res: Response) => {
    const updated = await updateProfileService(req.user!.sub, req.body);
    return sendOk(res, updated, "Profile updated successfully.");
  },
);

export const deleteAccountHandler = asyncHandler(
  async (req: Request, res: Response) => {
    const result = await deleteAccountService(req.user!.sub);
    return sendOk(res, result);
  },
);

export const changePasswordHandler = asyncHandler(
  async (req: Request, res: Response) => {
    const result = await changePasswordService(req.user!.sub, req.body);
    return sendOk(res, result, "Password changed successfully.");
  },
);

export const getSavedDestinationsHandler = asyncHandler(
  async (req: Request, res: Response) => {
    const result = await getSavedDestinationsService(req.user!.sub);
    return sendOk(res, result);
  },
);

export const toggleSavedDestinationHandler = asyncHandler(
  async (req: Request, res: Response) => {
    const cityId = Array.isArray(req.params.cityId)
      ? req.params.cityId[0]
      : req.params.cityId;
    if (!cityId) {
      throw new AppError(
        "City ID parameter is required.",
        httpStatus.badRequest,
      );
    }
    const result = await toggleSavedDestinationService(req.user!.sub, cityId);
    return sendOk(res, result);
  },
);
