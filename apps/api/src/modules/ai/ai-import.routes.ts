import {
  aiItineraryImportSchema,
  assistantChatRequestSchema,
} from "@template/shared";
import { createRouter } from "../../lib/create-router.js";
import { validateBody } from "../../lib/validate-request.js";
import { requireAuth } from "../../middleware/require-auth.js";
import { importAiItineraryHandler } from "./ai-import.controller.js";
import { assistantChatHandler } from "./assistant.controller.js";

const aiRouter = createRouter();

aiRouter.use(requireAuth);

aiRouter.post(
  "/import-itinerary",
  validateBody(aiItineraryImportSchema),
  importAiItineraryHandler,
);

aiRouter.post(
  "/assistant",
  validateBody(assistantChatRequestSchema),
  assistantChatHandler,
);

export { aiRouter };
