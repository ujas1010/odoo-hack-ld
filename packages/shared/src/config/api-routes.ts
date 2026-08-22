/**
 * API Routes Registry — Single Source of Truth
 *
 * This file is the central contract between the backend and frontend.
 *
 * ✅ BACKEND DEVELOPER: When you add a new endpoint, register it here FIRST.
 * ✅ FRONTEND DEVELOPER: Always import route paths from here. Never hardcode strings.
 *
 * Path Format: Full path as the frontend will call it (e.g. "/auth/login")
 * Method:      HTTP verb in uppercase (GET | POST | PUT | PATCH | DELETE)
 * Auth:        Whether the route requires a valid Bearer token
 */

export const apiRoutes = {
  // ─── Health ────────────────────────────────────────────────────────────────
  health: {
    check: {
      path: "/health",
      method: "GET",
      auth: false,
      description: "Returns server health status.",
    },
  },

  // ─── Auth & Profile ────────────────────────────────────────────────────────
  auth: {
    signup: {
      path: "/auth/signup",
      method: "POST",
      auth: false,
      description: "Register a new user account with email and password.",
    },
    login: {
      path: "/auth/login",
      method: "POST",
      auth: false,
      description: "Authenticate with email & password. Returns access token.",
    },
    me: {
      path: "/auth/me",
      method: "GET",
      auth: true,
      description: "Get authenticated user profile.",
    },
    updateProfile: {
      path: "/auth/profile",
      method: "PATCH",
      auth: true,
      description: "Update user profile details (name, language, photoUrl).",
    },
    changePassword: {
      path: "/auth/change-password",
      method: "POST",
      auth: true,
      description: "Change current user password.",
    },
    savedDestinations: {
      path: "/auth/saved-destinations",
      method: "GET",
      auth: true,
      description:
        "Get all saved destinations (bookmarked cities) for the user.",
    },
    toggleSavedDestination: {
      path: "/auth/saved-destinations/:cityId",
      method: "POST",
      auth: true,
      description: "Bookmark or remove a city from user's saved destinations.",
    },
  },

  // ─── Dashboard ─────────────────────────────────────────────────────────────
  dashboard: {
    summary: {
      path: "/dashboard/summary",
      method: "GET",
      auth: true,
      description:
        "Returns summary statistics and recent trips for the authenticated user.",
    },
  },

  // ─── ADD NEW ROUTES BELOW THIS LINE ────────────────────────────────────────
  // Follow the same pattern: add here first, then implement on backend, then consume on frontend.
} as const;

// ─── Derived Types (auto-generated, do not edit manually) ─────────────────────
export type ApiRoutes = typeof apiRoutes;
export type HttpMethod = "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
