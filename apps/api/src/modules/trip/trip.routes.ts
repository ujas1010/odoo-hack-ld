import {
  addStopSchema,
  createTripSchema,
  reorderStopsSchema,
  updateStopSchema,
  updateTripSchema,
} from "@template/shared";
import { createRouter } from "../../lib/create-router.js";
import { validateBody } from "../../lib/validate-request.js";
import { requireAuth } from "../../middleware/require-auth.js";
import {
  addStopHandler,
  deleteStopHandler,
  listStopsHandler,
  reorderStopsHandler,
  updateStopHandler,
} from "../itinerary/stop.controller.js";
import {
  createTripHandler,
  deleteTripHandler,
  getTripByIdHandler,
  getTripSummaryHandler,
  listTripsHandler,
  updateTripHandler,
} from "./trip.controller.js";

const tripRouter = createRouter();

// All trip and stop routes require authentication
tripRouter.use(requireAuth);

// ─── Trip CRUD & Summary ───────────────────────────────────────────────────────
tripRouter.post("/", validateBody(createTripSchema), createTripHandler);
tripRouter.get("/", listTripsHandler);
tripRouter.get("/:id", getTripByIdHandler);
tripRouter.patch("/:id", validateBody(updateTripSchema), updateTripHandler);
tripRouter.delete("/:id", deleteTripHandler);
tripRouter.get("/:id/summary", getTripSummaryHandler);

// ─── Stop & Itinerary Routes ───────────────────────────────────────────────────
tripRouter.get("/:tripId/stops", listStopsHandler);
tripRouter.post("/:tripId/stops", validateBody(addStopSchema), addStopHandler);
tripRouter.patch(
  "/:tripId/stops/reorder",
  validateBody(reorderStopsSchema),
  reorderStopsHandler,
);
tripRouter.patch(
  "/:tripId/stops/:stopId",
  validateBody(updateStopSchema),
  updateStopHandler,
);
tripRouter.delete("/:tripId/stops/:stopId", deleteStopHandler);

export { tripRouter };
