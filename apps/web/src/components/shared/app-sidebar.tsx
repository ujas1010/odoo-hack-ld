import { NavLink, Link } from "react-router-dom";
import { Sparkles, X, ArrowRight } from "lucide-react";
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
          className="fixed inset-0 z-40 bg-black/70 backdrop-blur-xs lg:hidden"
        />
      )}

      {/* Sidebar Shell */}
      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-50 flex w-72 flex-col justify-between border-r border-white/5 bg-[#13181F] p-6 transition-transform duration-300 lg:sticky lg:top-0 lg:h-screen lg:translate-x-0 shrink-0",
          isOpen
            ? "translate-x-0 shadow-2xl"
            : "-translate-x-full lg:translate-x-0",
        )}
      >
        <div className="space-y-6">
          {/* Logo & Mobile Close */}
          <div className="flex items-center justify-between">
            <Link to="/app" onClick={onClose}>
              <LogoMark />
            </Link>
            {onClose && (
              <button
                type="button"
                onClick={onClose}
                className="rounded-lg p-1.5 text-[#A1A7B3] hover:bg-white/5 hover:text-[#F7F8FA] lg:hidden"
              >
                <X className="size-5" />
              </button>
            )}
          </div>

          {/* Navigation Links */}
          <nav className="flex flex-col gap-1.5 pt-2">
            {privateNavigation.map((item) => (
              <NavLink
                key={item.href}
                to={item.href}
                end={item.href === "/app"}
                onClick={onClose}
                className={({ isActive }) =>
                  cn(
                    "flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-all duration-200",
                    isActive
                      ? "bg-[#FF6B3D]/15 text-[#FF6B3D] border border-[#FF6B3D]/25 font-semibold shadow-xs"
                      : "text-[#A1A7B3] hover:bg-white/5 hover:text-[#F7F8FA] border border-transparent",
                  )
                }
              >
                {({ isActive }) => (
                  <>
                    <item.icon
                      className={cn(
                        "size-5 shrink-0 transition-colors",
                        isActive ? "text-[#FF6B3D]" : "text-[#A1A7B3]",
                      )}
                    />
                    <span>{item.title}</span>
                  </>
                )}
              </NavLink>
            ))}
          </nav>
        </div>

        {/* Bottom AI Route Assistant Card (matches mockup) */}
        <div className="rounded-2xl bg-[#1D2129] p-4.5 border border-white/5 space-y-2.5">
          <div className="flex items-center gap-2 text-[#FF6B3D] font-bold text-sm">
            <Sparkles className="size-4 text-[#FF6B3D]" />
            <span>AI Route Assistant</span>
          </div>
          <p className="text-xs text-[#A1A7B3] leading-relaxed">
            Intelligent schedule generation, budgeting, and 1-click duplication.
          </p>
          <div className="pt-1">
            <Link
              to="/app/explore"
              onClick={onClose}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#FF6B3D] hover:underline"
            >
              <span>Learn More</span>
              <ArrowRight className="size-3" />
            </Link>
          </div>
        </div>
      </aside>
    </>
  );
}
