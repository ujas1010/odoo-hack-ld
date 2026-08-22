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
    <header className="sticky top-0 z-30 flex h-16 w-full items-center justify-between border-b border-border/60 bg-surface/80 backdrop-blur-xl px-4 sm:px-6 lg:px-8">
      {/* Left: Mobile Menu Toggle & User Greeting */}
      <div className="flex items-center gap-3">
        {onOpenMobileMenu && (
          <button
            type="button"
            onClick={onOpenMobileMenu}
            className="flex size-9 items-center justify-center rounded-xl border border-border/60 bg-surface text-muted-foreground hover:bg-surface-muted hover:text-foreground lg:hidden"
            title="Open navigation"
          >
            <Menu className="size-4" />
          </button>
        )}

        <div className="flex items-center gap-3">
          {user?.photoUrl ? (
            <img
              src={user.photoUrl}
              alt={user.name}
              className="size-9 rounded-full object-cover border border-primary/40 shadow-xs"
            />
          ) : (
            <div className="flex size-9 items-center justify-center rounded-full bg-primary/10 text-primary border border-primary/20">
              <User className="size-4" />
            </div>
          )}
          <div className="hidden sm:block">
            <p className="text-[10px] font-bold tracking-wider text-primary uppercase leading-tight">
              Explorer Workspace
            </p>
            <h1 className="text-sm sm:text-base font-extrabold text-foreground tracking-tight leading-tight">
              {user?.name ?? "Traveler"}
            </h1>
          </div>
        </div>
      </div>

      {/* Right: Actions */}
      <div className="flex items-center gap-2 sm:gap-2.5">
        <Link to={webRoutes.trips}>
          <Button
            size="sm"
            className="font-semibold shadow-md shadow-primary/20 h-8 px-3 text-xs"
          >
            <Plus className="size-3.5 mr-1" />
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
          className="h-8 px-2.5 text-xs text-muted-foreground hover:text-foreground"
        >
          <LogOut className="size-3.5" />
          <span className="hidden md:inline ml-1">Sign out</span>
        </Button>
      </div>
    </header>
  );
}
