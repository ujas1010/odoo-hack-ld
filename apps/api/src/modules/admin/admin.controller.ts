import type { Request, Response } from "express";
import type { AdminUsersQuery } from "@template/shared";
import { asyncHandler } from "../../lib/async-handler.js";
import { sendOk } from "../../lib/response.js";
import { getAdminStatsService, getAdminUsersService } from "./admin.service.js";

export const getAdminStatsHandler = asyncHandler(
  async (_req: Request, res: Response) => {
    const stats = await getAdminStatsService();
    return sendOk(res, stats);
  },
);

export const getAdminUsersHandler = asyncHandler(
  async (req: Request, res: Response) => {
    const users = await getAdminUsersService(
      req.query as unknown as AdminUsersQuery,
    );
    return sendOk(res, users);
  },
);
