import { createRouter } from "../../lib/create-router.js";
import { getPublicTripBySlugHandler } from "./trip.controller.js";

const shareRouter = createRouter();

// Public unauthenticated route for viewing shared trips
shareRouter.get("/:slug", getPublicTripBySlugHandler);

export { shareRouter };
