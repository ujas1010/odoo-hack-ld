import { MoonStar, SunMedium } from "lucide-react";
import { useTheme } from "@/hooks/use-theme";

export function ThemeToggle() {
  const { resolvedMode, toggleMode } = useTheme();

  return (
    <button
      onClick={toggleMode}
      type="button"
      className="flex items-center gap-1.5 rounded-xl border border-white/10 dark:border-white/10 bg-[#1D2129] px-3 py-1.5 text-xs font-semibold text-[#F7F8FA] hover:border-[#FF6B3D]/50 hover:text-[#FF6B3D] transition-all cursor-pointer shadow-xs"
      title={`Switch to ${resolvedMode === "dark" ? "light" : "dark"} mode`}
    >
      {resolvedMode === "dark" ? (
        <SunMedium className="size-4 text-[#FFC87A]" />
      ) : (
        <MoonStar className="size-4 text-[#FF6B3D]" />
      )}
      <span className="hidden sm:inline">
        {resolvedMode === "dark" ? "Light" : "Dark"} mode
      </span>
    </button>
  );
}
