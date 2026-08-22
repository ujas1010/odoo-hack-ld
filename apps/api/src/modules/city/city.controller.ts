import type { Request, Response } from "express";
import type { CityListQuery } from "@template/shared";
import { asyncHandler } from "../../lib/async-handler.js";
import { sendOk } from "../../lib/response.js";
import { AppError } from "../../middleware/error-handler.js";
import { httpStatus } from "../../constants/http.js";
import { getCityByIdService, listCitiesService } from "./city.service.js";

export const listCitiesHandler = asyncHandler(
  async (req: Request, res: Response) => {
    const result = await listCitiesService(
      req.query as unknown as CityListQuery,
    );
    return sendOk(res, result);
  },
);

export const getCityByIdHandler = asyncHandler(
  async (req: Request, res: Response) => {
    const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
    if (!id) {
      throw new AppError(
        "City ID parameter is required.",
        httpStatus.badRequest,
      );
    }
    const city = await getCityByIdService(id);
    return sendOk(res, city);
  },
);
