export const appRoutes = {
  home: "/",
  login: "/auth/login",
  app: "/app",
  dashboard: "/app",
  trips: "/app/trips",
  itineraryBuilder: "/app/trips/:id/builder",
  explore: "/app/explore",
  settings: "/app/settings",
} as const;
