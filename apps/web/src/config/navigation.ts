import type { LucideIcon } from "lucide-react";
import { LayoutDashboard, Plane, Compass, Settings, LogIn } from "lucide-react";
import { webRoutes } from "@/config/routes";

export type NavigationItem = {
  title: string;
  href: string;
  icon: LucideIcon;
  badge?: string;
};

export const privateNavigation: NavigationItem[] = [
  {
    title: "Dashboard",
    href: webRoutes.dashboard,
    icon: LayoutDashboard,
  },
  {
    title: "My Trips",
    href: webRoutes.trips,
    icon: Plane,
  },
  {
    title: "Explore Destinations",
    href: webRoutes.explore,
    icon: Compass,
  },
  {
    title: "Settings & Profile",
    href: webRoutes.settings,
    icon: Settings,
  },
];

export const publicNavigation: NavigationItem[] = [
  {
    title: "Sign In",
    href: webRoutes.login,
    icon: LogIn,
  },
];
