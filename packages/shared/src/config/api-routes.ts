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
      description:
        "Update user profile details (name, email, language, photoUrl).",
    },
    changePassword: {
      path: "/auth/change-password",
      method: "POST",
      auth: true,
      description: "Change current user password.",
    },
    deleteAccount: {
      path: "/auth/me",
      method: "DELETE",
      auth: true,
      description:
        "Delete authenticated user account and cascade delete all owned trips and data.",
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

  // ─── Trips ─────────────────────────────────────────────────────────────────
  trips: {
    list: {
      path: "/trips",
      method: "GET",
      auth: true,
      description: "List authenticated user trips (paginated, searchable).",
    },
    create: {
      path: "/trips",
      method: "POST",
      auth: true,
      description: "Create a new trip.",
    },
    getById: {
      path: "/trips/:id",
      method: "GET",
      auth: true,
      description: "Get trip details with ordered stops and summary counts.",
    },
    getFullItinerary: {
      path: "/trips/:id/full-itinerary",
      method: "GET",
      auth: true,
      description:
        "Get fully hydrated trip hierarchy (stops, day timeline, activities, budget) for timeline & calendar views.",
    },
    update: {
      path: "/trips/:id",
      method: "PATCH",
      auth: true,
      description:
        "Update trip metadata (name, dates, description, visibility, cover).",
    },
    delete: {
      path: "/trips/:id",
      method: "DELETE",
      auth: true,
      description:
        "Delete trip and cascade delete all stops, activities, and expenses.",
    },
    summary: {
      path: "/trips/:id/summary",
      method: "GET",
      auth: true,
      description: "Get summary stats for a single trip.",
    },
    duplicate: {
      path: "/trips/:id/duplicate",
      method: "POST",
      auth: true,
      description:
        "Deep clone a trip with all its stops and activities under the authenticated user.",
    },
    generateShareLink: {
      path: "/trips/:id/share-link",
      method: "POST",
      auth: true,
      description:
        "Generate or retrieve a unique public share link for a trip.",
    },
    revokeShareLink: {
      path: "/trips/:id/share-link",
      method: "DELETE",
      auth: true,
      description: "Revoke the public share link and make trip private.",
    },
  },

  // ─── Public Sharing ────────────────────────────────────────────────────────
  share: {
    getBySlug: {
      path: "/share/:slug",
      method: "GET",
      auth: false,
      description:
        "Public read-only projection of a shared trip by its unique slug.",
    },
  },

  // ─── Stops & Itinerary ─────────────────────────────────────────────────────
  stops: {
    list: {
      path: "/trips/:tripId/stops",
      method: "GET",
      auth: true,
      description: "List all ordered stops for a trip.",
    },
    add: {
      path: "/trips/:tripId/stops",
      method: "POST",
      auth: true,
      description: "Add a city stop to a trip with arrival/departure dates.",
    },
    update: {
      path: "/trips/:tripId/stops/:stopId",
      method: "PATCH",
      auth: true,
      description: "Update stop dates or city assignment.",
    },
    delete: {
      path: "/trips/:tripId/stops/:stopId",
      method: "DELETE",
      auth: true,
      description: "Delete a stop and cascade delete its planned activities.",
    },
    reorder: {
      path: "/trips/:tripId/stops/reorder",
      method: "PATCH",
      auth: true,
      description: "Reorder stops within a trip in a single transaction.",
    },
  },

  // ─── City Catalog ──────────────────────────────────────────────────────────
  cities: {
    list: {
      path: "/cities",
      method: "GET",
      auth: false,
      description: "Search and filter reference cities catalog.",
    },
    getById: {
      path: "/cities/:id",
      method: "GET",
      auth: false,
      description: "Get city details with popular activities catalog.",
    },
  },

  // ─── Activity Catalog ──────────────────────────────────────────────────────
  activities: {
    list: {
      path: "/activities",
      method: "GET",
      auth: false,
      description: "Search activities by city, category, or keyword.",
    },
    getById: {
      path: "/activities/:id",
      method: "GET",
      auth: false,
      description: "Get activity details.",
    },
    categories: {
      path: "/activities/categories",
      method: "GET",
      auth: false,
      description: "List all available activity categories.",
    },
  },

  // ─── Planned Activities & Itinerary ────────────────────────────────────────
  itinerary: {
    listActivities: {
      path: "/trips/:tripId/stops/:stopId/activities",
      method: "GET",
      auth: true,
      description:
        "List scheduled activities in a stop ordered by date and time.",
    },
    addActivity: {
      path: "/trips/:tripId/stops/:stopId/activities",
      method: "POST",
      auth: true,
      description: "Schedule a catalog activity into a stop.",
    },
    updateActivity: {
      path: "/trips/:tripId/stops/:stopId/activities/:plannedActivityId",
      method: "PATCH",
      auth: true,
      description: "Update planned activity timing, cost override, or notes.",
    },
    deleteActivity: {
      path: "/trips/:tripId/stops/:stopId/activities/:plannedActivityId",
      method: "DELETE",
      auth: true,
      description: "Remove a planned activity from a stop.",
    },
    reorderActivities: {
      path: "/trips/:tripId/stops/:stopId/activities/reorder",
      method: "PATCH",
      auth: true,
      description: "Reorder planned activities within a stop or day.",
    },
    batchImport: {
      path: "/trips/:tripId/itinerary/import",
      method: "POST",
      auth: true,
      description:
        "Batch import an array of planned activities into existing trip stops.",
    },
  },

  // ─── Budget & Expenses ─────────────────────────────────────────────────────
  budget: {
    getSummary: {
      path: "/trips/:tripId/budget",
      method: "GET",
      auth: true,
      description:
        "Get computed trip budget summary (totals, category breakdown, daily average).",
    },
  },

  expenses: {
    list: {
      path: "/trips/:tripId/expenses",
      method: "GET",
      auth: true,
      description: "List all manual expenses recorded on a trip.",
    },
    create: {
      path: "/trips/:tripId/expenses",
      method: "POST",
      auth: true,
      description: "Record a new expense on a trip.",
    },
    update: {
      path: "/trips/:tripId/expenses/:expenseId",
      method: "PATCH",
      auth: true,
      description: "Update expense amount, category, date, or note.",
    },
    delete: {
      path: "/trips/:tripId/expenses/:expenseId",
      method: "DELETE",
      auth: true,
      description: "Delete an expense entry from a trip.",
    },
  },

  // ─── Admin Analytics ───────────────────────────────────────────────────────
  admin: {
    stats: {
      path: "/admin/stats",
      method: "GET",
      auth: true,
      description:
        "Platform aggregate statistics for users, trips, stops, and expenses (admin only).",
    },
    users: {
      path: "/admin/users",
      method: "GET",
      auth: true,
      description:
        "List all platform users with roles and trip counts (admin only).",
    },
  },

  // ─── AI Itinerary & Suggestions ───────────────────────────────────────────
  ai: {
    importItinerary: {
      path: "/ai/import-itinerary",
      method: "POST",
      auth: true,
      description:
        "Bulk import full AI-generated or structured itinerary JSON into database in one transaction.",
    },
    generateSuggestions: {
      path: "/trips/:tripId/ai-suggestions",
      method: "POST",
      auth: true,
      description:
        "Generate smart activity suggestions for a trip based on user interests, pace, and destination catalog.",
    },
    assistant: {
      path: "/ai/assistant",
      method: "POST",
      auth: true,
      description:
        "Conversational Trip Copilot. Sends the user's message plus their live travel data to an OpenRouter LLM and returns a natural-language reply.",
    },
  },

  // ─── ADD NEW ROUTES BELOW THIS LINE ────────────────────────────────────────
  // Follow the same pattern: add here first, then implement on backend, then consume on frontend.
} as const;

// ─── Derived Types (auto-generated, do not edit manually) ─────────────────────
export type ApiRoutes = typeof apiRoutes;
export type HttpMethod = "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
