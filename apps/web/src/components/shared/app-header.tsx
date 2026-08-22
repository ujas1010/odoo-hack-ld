import { Link } from "react-router-dom";
import { LogOut, Plus, User, Menu } from "lucide-react";
import { webRoutes } from "@/config/routes";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/shared/theme-toggle";
import { NotificationPopover } from "@/components/shared/notification-popover";
import { useAuthStore } from "@/stores/auth-store";

interface AppHeaderProps {
  onOpenMobileMenu?: () => void;
}

export function AppHeader({ onOpenMobileMenu }: AppHeaderProps) {
  const user = useAuthStore((state) => state.user);
  const clearSession = useAuthStore((state) => state.clearSession);

  return (
    <header className="sticky top-0 z-30 flex h-18 w-full items-center justify-between border-b border-white/5 bg-[#13181F]/90 backdrop-blur-xl px-4 sm:px-6 lg:px-8">
      {/* Left: Mobile Menu Toggle & User Greeting */}
      <div className="flex items-center gap-3.5">
        {onOpenMobileMenu && (
          <button
            type="button"
            onClick={onOpenMobileMenu}
            className="flex size-10 items-center justify-center rounded-xl border border-white/10 bg-[#1D2129] text-[#A1A7B3] hover:bg-[#1D2129]/80 hover:text-[#F7F8FA] lg:hidden"
            title="Open navigation"
          >
            <Menu className="size-5" />
          </button>
        )}

        <div className="flex items-center gap-3">
          {user?.photoUrl ? (
            <img
              src={user.photoUrl}
              alt={user.name}
              className="size-10 rounded-full object-cover border border-[#FF6B3D]/40 shadow-xs"
            />
          ) : (
            <div className="flex size-10 items-center justify-center rounded-full bg-[#FF6B3D]/15 text-[#FF6B3D] border border-[#FF6B3D]/30">
              <User className="size-5" />
            </div>
          )}
          <div className="hidden sm:block">
            <p className="text-[11px] font-bold tracking-wider text-[#FF6B3D] uppercase leading-tight">
              Explorer Workspace
            </p>
            <h1 className="text-sm sm:text-base font-extrabold text-[#F7F8FA] tracking-tight leading-tight">
              {user?.name ?? "Traveler"}
            </h1>
          </div>
        </div>
      </div>

      {/* Right: Actions */}
      <div className="flex items-center gap-2 sm:gap-3">
        <Link to={webRoutes.trips}>
          <Button
            size="sm"
            className="font-semibold shadow-md shadow-[#FF6B3D]/25"
          >
            <Plus className="size-4 mr-1" />
            <span>Plan Trip</span>
          </Button>
        </Link>

        {/* Live Travel Notifications Popover */}
        <NotificationPopover />

        {/* Theme Toggle */}
        <ThemeToggle />

        {/* Sign out */}
        <Button
          variant="outline"
          size="sm"
          onClick={clearSession}
          type="button"
          title="Sign out"
          className="text-[#A1A7B3] hover:text-[#F7F8FA]"
        >
          <LogOut className="size-4" />
          <span className="hidden md:inline ml-1">Sign out</span>
        </Button>
      </div>
    </header>
  );
}
