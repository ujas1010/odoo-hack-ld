import { Router } from "express";
import { activityRouter } from "../modules/activity/activity.routes.js";
import { adminRouter } from "../modules/admin/admin.routes.js";
import { aiRouter } from "../modules/ai/ai-import.routes.js";
import { authRouter } from "../modules/auth/auth.routes.js";
import { cityRouter } from "../modules/city/city.routes.js";
import { dashboardRouter } from "../modules/dashboard/dashboard.routes.js";
import { healthRouter } from "../modules/health/health.routes.js";
import { shareRouter } from "../modules/trip/share.routes.js";
import { tripRouter } from "../modules/trip/trip.routes.js";

export const apiRouter = Router();

apiRouter.use("/health", healthRouter);
apiRouter.use("/auth", authRouter);
apiRouter.use("/dashboard", dashboardRouter);
apiRouter.use("/trips", tripRouter);
apiRouter.use("/cities", cityRouter);
apiRouter.use("/activities", activityRouter);
apiRouter.use("/share", shareRouter);
apiRouter.use("/admin", adminRouter);
apiRouter.use("/ai", aiRouter);
