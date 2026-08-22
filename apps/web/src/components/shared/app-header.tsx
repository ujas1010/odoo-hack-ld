import { Link } from "react-router-dom";
import { LogOut, Plus, User } from "lucide-react";
import { webRoutes } from "@/config/routes";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/shared/theme-toggle";
import { useAuthStore } from "@/stores/auth-store";

export function AppHeader() {
  const user = useAuthStore((state) => state.user);
  const clearSession = useAuthStore((state) => state.clearSession);

  return (
    <header className="surface-card flex flex-col gap-4 p-5 md:flex-row md:items-center md:justify-between">
      <div className="flex items-center gap-3">
        {user?.photoUrl ? (
          <img
            src={user.photoUrl}
            alt={user.name}
            className="size-11 rounded-full object-cover border-2 border-primary/30 shadow-sm"
          />
        ) : (
          <div className="flex size-11 items-center justify-center rounded-full bg-primary/10 text-primary border border-primary/20">
            <User className="size-5" />
          </div>
        )}
        <div>
          <p className="text-xs font-semibold tracking-wider text-primary uppercase">
            Explorer Workspace
          </p>
          <h1 className="text-xl md:text-2xl font-bold text-foreground">
            {user?.name ?? "Traveler"}
          </h1>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2.5">
        <Link to={webRoutes.trips}>
          <Button
            size="sm"
            className="font-semibold shadow-md shadow-primary/20"
          >
            <Plus className="size-4" />
            <span>Plan New Trip</span>
          </Button>
        </Link>

        <ThemeToggle />

        <Button
          variant="outline"
          size="sm"
          onClick={clearSession}
          type="button"
          title="Sign out"
        >
          <LogOut className="size-4" />
          <span className="hidden sm:inline">Sign out</span>
        </Button>
      </div>
    </header>
  );
}
