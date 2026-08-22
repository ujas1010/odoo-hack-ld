import { createBrowserRouter } from "react-router-dom";
import { webRoutes } from "@/config/routes";
import { AppLayout } from "@/components/shared/app-layout";
import { NotFoundPage } from "@/components/shared/not-found";
import { ProtectedRoute } from "@/features/auth/routes/protected-route";
import { LoginPage } from "@/features/auth/pages/login-page";
import { DashboardPage } from "@/features/dashboard/pages/dashboard-page";
import { HomePage } from "@/features/marketing/pages/home-page";
import { SettingsPage } from "@/features/settings/pages/settings-page";
import { TripListPage } from "@/features/trips/pages/trip-list-page";
import { ExplorePage } from "@/features/explore/pages/explore-page";
import { ItineraryBuilderPage } from "@/features/itinerary/pages/itinerary-builder-page";

export const router = createBrowserRouter([
  {
    path: webRoutes.home,
    element: <HomePage />,
  },
  {
    path: webRoutes.login,
    element: <LoginPage />,
  },
  {
    element: <ProtectedRoute />,
    children: [
      {
        element: <AppLayout />,
        children: [
          {
            path: webRoutes.dashboard,
            element: <DashboardPage />,
          },
          {
            path: webRoutes.trips,
            element: <TripListPage />,
          },
          {
            path: webRoutes.tripDetail,
            element: <ItineraryBuilderPage />,
          },
          {
            path: webRoutes.itineraryBuilder,
            element: <ItineraryBuilderPage />,
          },
          {
            path: webRoutes.explore,
            element: <ExplorePage />,
          },
          {
            path: webRoutes.settings,
            element: <SettingsPage />,
          },
        ],
      },
    ],
  },
  {
    path: "*",
    element: <NotFoundPage />,
  },
]);
