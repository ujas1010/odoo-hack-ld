import type { HTMLAttributes, PropsWithChildren } from "react";
import { cn } from "@/lib/cn";

export function Card({
  className,
  ...props
}: PropsWithChildren<HTMLAttributes<HTMLDivElement>>) {
  return (
    <div
      className={cn(
        "rounded-2xl border border-white/5 bg-[#1D2129] p-6 text-card-foreground shadow-md shadow-black/20 transition-all duration-200",
        className,
      )}
      {...props}
    />
  );
}
