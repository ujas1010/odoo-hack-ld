import {
  addPlannedActivitySchema,
  addStopSchema,
  aiSuggestionRequestSchema,
  batchItineraryImportSchema,
  createExpenseSchema,
  createTripSchema,
  duplicateTripSchema,
  reorderPlannedActivitiesSchema,
  reorderStopsSchema,
  updateExpenseSchema,
  updatePlannedActivitySchema,
  updateStopSchema,
  updateTripSchema,
} from "@template/shared";
import { createRouter } from "../../lib/create-router.js";
import { validateBody } from "../../lib/validate-request.js";
import { requireAuth } from "../../middleware/require-auth.js";
import { generateAiSuggestionsHandler } from "../ai/ai-suggestion.controller.js";
import { getBudgetSummaryHandler } from "../budget/budget.controller.js";
import {
  createExpenseHandler,
  deleteExpenseHandler,
  listExpensesHandler,
  updateExpenseHandler,
} from "../budget/expense.controller.js";
import {
  addPlannedActivityHandler,
  batchImportItineraryHandler,
  deletePlannedActivityHandler,
  listPlannedActivitiesHandler,
  reorderPlannedActivitiesHandler,
  updatePlannedActivityHandler,
} from "../itinerary/planned-activity.controller.js";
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
  duplicateTripHandler,
  generateShareLinkHandler,
  getFullItineraryHandler,
  getTripByIdHandler,
  getTripSummaryHandler,
  listTripsHandler,
  revokeShareLinkHandler,
  updateTripHandler,
} from "./trip.controller.js";

const tripRouter = createRouter();

// All trip and nested sub-resource routes require authentication
tripRouter.use(requireAuth);

// ─── Trip CRUD & Summary ───────────────────────────────────────────────────────
tripRouter.post("/", validateBody(createTripSchema), createTripHandler);
tripRouter.get("/", listTripsHandler);
tripRouter.get("/:id", getTripByIdHandler);
tripRouter.get("/:id/full-itinerary", getFullItineraryHandler);
tripRouter.patch("/:id", validateBody(updateTripSchema), updateTripHandler);
tripRouter.delete("/:id", deleteTripHandler);
tripRouter.get("/:id/summary", getTripSummaryHandler);

// ─── Sharing & Duplication ─────────────────────────────────────────────────────
tripRouter.post(
  "/:id/duplicate",
  validateBody(duplicateTripSchema),
  duplicateTripHandler,
);
tripRouter.post("/:id/share-link", generateShareLinkHandler);
tripRouter.delete("/:id/share-link", revokeShareLinkHandler);

// ─── AI Suggestions ────────────────────────────────────────────────────────────
tripRouter.post(
  "/:tripId/ai-suggestions",
  validateBody(aiSuggestionRequestSchema),
  generateAiSuggestionsHandler,
);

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

// ─── Planned Activity Routes ───────────────────────────────────────────────────
tripRouter.get(
  "/:tripId/stops/:stopId/activities",
  listPlannedActivitiesHandler,
);
tripRouter.post(
  "/:tripId/stops/:stopId/activities",
  validateBody(addPlannedActivitySchema),
  addPlannedActivityHandler,
);
tripRouter.post(
  "/:tripId/itinerary/import",
  validateBody(batchItineraryImportSchema),
  batchImportItineraryHandler,
);
tripRouter.patch(
  "/:tripId/stops/:stopId/activities/reorder",
  validateBody(reorderPlannedActivitiesSchema),
  reorderPlannedActivitiesHandler,
);
tripRouter.patch(
  "/:tripId/stops/:stopId/activities/:plannedActivityId",
  validateBody(updatePlannedActivitySchema),
  updatePlannedActivityHandler,
);
tripRouter.delete(
  "/:tripId/stops/:stopId/activities/:plannedActivityId",
  deletePlannedActivityHandler,
);

// ─── Budget & Expense Routes ───────────────────────────────────────────────────
tripRouter.get("/:tripId/budget", getBudgetSummaryHandler);
tripRouter.get("/:tripId/expenses", listExpensesHandler);
tripRouter.post(
  "/:tripId/expenses",
  validateBody(createExpenseSchema),
  createExpenseHandler,
);
tripRouter.patch(
  "/:tripId/expenses/:expenseId",
  validateBody(updateExpenseSchema),
  updateExpenseHandler,
);
tripRouter.delete("/:tripId/expenses/:expenseId", deleteExpenseHandler);

export { tripRouter };
