import { Compass } from "lucide-react";
import { cn } from "@/lib/cn";

export function LogoMark({ className }: { className?: string }) {
  return (
    <div className={cn("flex items-center gap-3", className)}>
      <div className="flex size-11 items-center justify-center rounded-2xl bg-gradient-to-br from-primary to-accent text-white shadow-lg shadow-primary/20">
        <Compass className="size-6" />
      </div>
      <div>
        <p className="text-base font-extrabold tracking-tight text-foreground">
          GlobeTrotter
        </p>
        <p className="text-[10px] font-bold tracking-widest text-primary uppercase -mt-0.5">
          Travel Planner
        </p>
      </div>
    </div>
  );
}
