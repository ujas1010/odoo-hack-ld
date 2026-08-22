import { createRouter } from "../../lib/create-router.js";
import { validateBody } from "../../lib/validate-request.js";
import { requireAuth } from "../../middleware/require-auth.js";
import {
  changePasswordHandler,
  deleteAccountHandler,
  getSavedDestinationsHandler,
  loginHandler,
  meHandler,
  signupHandler,
  toggleSavedDestinationHandler,
  updateProfileHandler,
} from "./auth.controller.js";
import {
  changePasswordInputSchema,
  loginInputSchema,
  signupInputSchema,
  updateProfileInputSchema,
} from "./auth.schema.js";

const authRouter = createRouter();

// Public routes
authRouter.post("/signup", validateBody(signupInputSchema), signupHandler);
authRouter.post("/login", validateBody(loginInputSchema), loginHandler);

// Protected routes
authRouter.get("/me", requireAuth, meHandler);
authRouter.delete("/me", requireAuth, deleteAccountHandler);
authRouter.patch(
  "/profile",
  requireAuth,
  validateBody(updateProfileInputSchema),
  updateProfileHandler,
);
authRouter.post(
  "/change-password",
  requireAuth,
  validateBody(changePasswordInputSchema),
  changePasswordHandler,
);
authRouter.get("/saved-destinations", requireAuth, getSavedDestinationsHandler);
authRouter.post(
  "/saved-destinations/:cityId",
  requireAuth,
  toggleSavedDestinationHandler,
);

export { authRouter };
