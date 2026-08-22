export const webRoutes = {
  home: "/",
  login: "/auth/login",
  app: "/app",
  dashboard: "/app",
  trips: "/app/trips",
  tripDetail: "/app/trips/:id",
  itineraryBuilder: "/app/trips/:id/builder",
  explore: "/app/explore",
  settings: "/app/settings",
} as const;
