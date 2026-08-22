import { NavLink } from "react-router-dom";
import { Sparkles } from "lucide-react";
import { privateNavigation } from "@/config/navigation";
import { cn } from "@/lib/cn";
import { LogoMark } from "@/components/shared/logo-mark";

export function AppSidebar() {
  return (
    <aside className="surface-card w-full lg:w-64 lg:sticky lg:top-6 lg:h-[calc(100vh-3rem)] rounded-3xl p-5 sm:p-6 flex flex-col justify-between gap-6 shadow-xl border border-white/10 shrink-0 bg-surface">
      <div className="space-y-6">
        <LogoMark />

        <nav className="flex flex-col gap-1.5 pt-2">
          {privateNavigation.map((item) => (
            <NavLink
              key={item.href}
              to={item.href}
              end={item.href === "/app"}
              className={({ isActive }) =>
                cn(
                  "flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-semibold transition-all duration-200",
                  isActive
                    ? "bg-primary text-white shadow-lg shadow-primary/30 border border-primary-light/30"
                    : "text-muted-foreground hover:bg-surface-muted hover:text-foreground",
                )
              }
            >
              <item.icon className="size-4 shrink-0" />
              <span>{item.title}</span>
            </NavLink>
          ))}
        </nav>
      </div>

      {/* Bottom Pro / Tips Card */}
      <div className="hidden lg:block rounded-2xl bg-gradient-to-tr from-primary/15 via-surface-muted/30 to-secondary/15 p-4 border border-border/60 space-y-2">
        <div className="flex items-center gap-2 text-primary font-bold text-xs">
          <Sparkles className="size-3.5" />
          <span>Smart Assistant</span>
        </div>
        <p className="text-[11px] text-muted-foreground leading-snug">
          Use the AI Optimizer inside your trips to plan activities and stay on
          budget.
        </p>
      </div>
    </aside>
  );
}
