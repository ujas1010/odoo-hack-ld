export const webRoutes = {
  home: "/",
  login: "/auth/login",
  app: "/app",
  dashboard: "/app",
  trips: "/app/trips",
  tripBuilder: "/app/trips/:id/builder",
  tripTimeline: "/app/trips/:id/timeline",
  tripCalendar: "/app/trips/:id/calendar",
  tripBudget: "/app/trips/:id/budget",
  share: "/share/:slug",
  settings: "/app/settings",
} as const;
