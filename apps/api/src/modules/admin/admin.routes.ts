import { createRouter } from "../../lib/create-router.js";
import { requireAdmin } from "../../middleware/require-admin.js";
import { requireAuth } from "../../middleware/require-auth.js";
import {
  getAdminStatsHandler,
  getAdminUsersHandler,
} from "./admin.controller.js";

const adminRouter = createRouter();

// Admin routes require auth and admin role
adminRouter.use(requireAuth);
adminRouter.use(requireAdmin);

adminRouter.get("/stats", getAdminStatsHandler);
adminRouter.get("/users", getAdminUsersHandler);

export { adminRouter };
