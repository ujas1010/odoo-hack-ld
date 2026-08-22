import { NavLink } from "react-router-dom";
import { Sparkles, Compass, X } from "lucide-react";
import { privateNavigation } from "@/config/navigation";
import { cn } from "@/lib/cn";
import { LogoMark } from "@/components/shared/logo-mark";

interface AppSidebarProps {
  isOpen?: boolean;
  onClose?: () => void;
}

export function AppSidebar({ isOpen, onClose }: AppSidebarProps) {
  return (
    <>
      {/* Mobile Backdrop */}
      {isOpen && (
        <div
          onClick={onClose}
          className="fixed inset-0 z-40 bg-black/60 backdrop-blur-xs lg:hidden"
        />
      )}

      {/* Sidebar Shell */}
      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-50 flex w-72 flex-col justify-between border-r border-border/60 bg-surface/90 backdrop-blur-xl p-6 transition-transform duration-300 lg:sticky lg:top-0 lg:h-screen lg:translate-x-0 shrink-0",
          isOpen
            ? "translate-x-0 shadow-2xl"
            : "-translate-x-full lg:translate-x-0",
        )}
      >
        <div className="space-y-6">
          {/* Logo & Mobile Close */}
          <div className="flex items-center justify-between">
            <LogoMark />
            {onClose && (
              <button
                type="button"
                onClick={onClose}
                className="rounded-lg p-1.5 text-muted-foreground hover:bg-surface-muted hover:text-foreground lg:hidden"
              >
                <X className="size-5" />
              </button>
            )}
          </div>

          {/* Navigation Links */}
          <nav className="flex flex-col gap-2 pt-2">
            {privateNavigation.map((item) => (
              <NavLink
                key={item.href}
                to={item.href}
                end={item.href === "/app"}
                onClick={onClose}
                className={({ isActive }) =>
                  cn(
                    "flex items-center gap-3.5 rounded-xl px-4 py-3 text-[0.95rem] font-semibold transition-all duration-200",
                    isActive
                      ? "bg-primary text-white shadow-md shadow-primary/25 font-bold"
                      : "text-muted-foreground hover:bg-surface-muted/70 hover:text-foreground",
                  )
                }
              >
                <item.icon className="size-5 shrink-0" />
                <span>{item.title}</span>
              </NavLink>
            ))}
          </nav>
        </div>

        {/* Bottom Explorer Pro Badge */}
        <div className="rounded-2xl bg-gradient-to-tr from-primary/10 via-surface-muted/40 to-secondary/10 p-5 border border-border/60 space-y-2.5">
          <div className="flex items-center gap-2 text-primary font-bold text-sm">
            <Sparkles className="size-4" />
            <span>AI Route Assistant</span>
          </div>
          <p className="text-xs text-muted-foreground leading-relaxed">
            Intelligent schedule generation, budgeting, and 1-click duplication.
          </p>
          <div className="pt-1">
            <span className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-muted-foreground">
              <Compass className="size-3.5 text-secondary" /> GlobeTrotter v1.0
            </span>
          </div>
        </div>
      </aside>
    </>
  );
}
