import { forwardRef, type InputHTMLAttributes } from "react";
import { cn } from "@/lib/cn";

export const Input = forwardRef<
  HTMLInputElement,
  InputHTMLAttributes<HTMLInputElement>
>(({ className, ...props }, ref) => {
  return (
    <input
      ref={ref}
      className={cn(
        "flex h-11 w-full rounded-xl border border-white/10 bg-[#13181F] px-3.5 py-2 text-sm text-[#F7F8FA] shadow-xs placeholder:text-[#6E7480] transition-colors focus-visible:outline-none focus-visible:border-[#FF6B3D] focus-visible:ring-2 focus-visible:ring-[#FF6B3D]/25 disabled:cursor-not-allowed disabled:opacity-50",
        className,
      )}
      {...props}
    />
  );
});

Input.displayName = "Input";
