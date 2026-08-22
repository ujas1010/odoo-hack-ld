import type { NextFunction, Request, Response } from "express";
import { httpStatus } from "../constants/http.js";

export function requireAdmin(req: Request, res: Response, next: NextFunction) {
  if (!req.user || req.user.role !== "admin") {
    return res.status(httpStatus.forbidden).json({
      message: "Access forbidden: administrator privileges required.",
    });
  }
  return next();
}
