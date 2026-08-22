import type { PropsWithChildren } from "react";
import { cn } from "@/lib/cn";

const toneMap = {
  primary: "border-[#FF6B3D]/30 bg-[#FF6B3D]/15 text-[#FF6B3D]",
  secondary: "border-[#FF6B38]/30 bg-[#FF6B38]/15 text-[#FF6B38]",
  coral: "border-[#FF6B38]/40 bg-[#FF6B38]/20 text-[#FF6B38]",
  amber: "border-[#FFC87A]/40 bg-[#FFC87A]/15 text-[#FFC87A]",
  warning: "border-[#FFC87A]/40 bg-[#FFC87A]/15 text-[#FFC87A]",
  success: "border-emerald-500/30 bg-emerald-500/15 text-emerald-400",
  danger: "border-rose-500/30 bg-rose-500/15 text-rose-400",
  neutral: "border-white/10 bg-[#13181F] text-[#A1A7B3]",
} as const;

type BadgeTone = keyof typeof toneMap;

export function Badge({
  children,
  tone = "neutral",
  className,
}: PropsWithChildren<{ tone?: BadgeTone; className?: string }>) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold tracking-wide",
        toneMap[tone],
        className,
      )}
    >
      {children}
    </span>
  );
}
