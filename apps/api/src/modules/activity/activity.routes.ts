import { createRouter } from "../../lib/create-router.js";
import {
  getActivityByIdHandler,
  getActivityCategoriesHandler,
  listActivitiesHandler,
} from "./activity.controller.js";

const activityRouter = createRouter();

// Public reference endpoints
activityRouter.get("/categories", getActivityCategoriesHandler);
activityRouter.get("/", listActivitiesHandler);
activityRouter.get("/:id", getActivityByIdHandler);

export { activityRouter };
