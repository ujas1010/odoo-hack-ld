import type { CSSProperties, PropsWithChildren } from "react";
import { cn } from "@/lib/cn";
import { useInView } from "@/hooks/use-in-view";

type RevealProps = PropsWithChildren<{
  className?: string;
  /** Stagger delay in ms (kept small — subtle, never makes the user wait). */
  delayMs?: number;
}>;

/**
 * Wraps content in a scroll-triggered "reveal" (fade + slight rise + blur→sharp).
 * Motion tokens live in style.css and honour prefers-reduced-motion.
 */
export function Reveal({ children, className, delayMs = 0 }: RevealProps) {
  const { ref, inView } = useInView<HTMLDivElement>();

  return (
    <div
      ref={ref}
      className={cn("reveal", inView && "is-visible", className)}
      style={{ "--delay": `${delayMs}ms` } as CSSProperties}
    >
      {children}
    </div>
  );
}
