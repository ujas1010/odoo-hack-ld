import type { Request, Response } from "express";
import { asyncHandler } from "../../lib/async-handler.js";
import { sendOk } from "../../lib/response.js";
import { assistantChatService } from "./assistant.service.js";

export const assistantChatHandler = asyncHandler(
  async (req: Request, res: Response) => {
    const result = await assistantChatService(req.user!.sub, req.body);
    return sendOk(res, result);
  },
);
