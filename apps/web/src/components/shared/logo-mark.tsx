import { Compass } from "lucide-react";
import { cn } from "@/lib/cn";

export function LogoMark({ className }: { className?: string }) {
  return (
    <div className={cn("flex items-center gap-3", className)}>
      <div className="flex size-10 items-center justify-center rounded-xl bg-gradient-to-br from-[#FF6B3D] via-[#FF6B38] to-[#FFC87A] text-white shadow-md shadow-[#FF6B3D]/30">
        <Compass className="size-5" />
      </div>
      <div className="flex flex-col">
        <span className="font-heading text-lg font-extrabold tracking-tight text-[#F7F8FA] leading-tight">
          GlobeTrotter
        </span>
        <span className="text-[10px] font-bold uppercase tracking-widest text-[#FF6B3D]">
          TRAVEL PLANNER
        </span>
      </div>
    </div>
  );
}
