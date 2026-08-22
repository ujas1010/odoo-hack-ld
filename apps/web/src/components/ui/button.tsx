import { cva, type VariantProps } from "class-variance-authority";
import {
  forwardRef,
  type ButtonHTMLAttributes,
  type PropsWithChildren,
} from "react";
import { cn } from "@/lib/cn";

export const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF6B3D]/40 active:scale-[0.98] disabled:pointer-events-none disabled:opacity-50 cursor-pointer [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        primary:
          "bg-gradient-to-r from-[#FF6B3D] via-[#FF6B38] to-[#FFC87A] text-white shadow-md shadow-[#FF6B3D]/25 hover:-translate-y-0.5 hover:shadow-lg hover:shadow-[#FF6B3D]/40 active:translate-y-0 font-bold",
        secondary:
          "border border-white/10 bg-[#1D2129] text-[#F7F8FA] hover:-translate-y-0.5 hover:border-[#FF6B3D]/40 hover:bg-[#13181F] shadow-sm",
        ghost:
          "bg-transparent text-foreground hover:bg-[#FF6B3D]/10 hover:text-[#FF6B3D]",
        outline:
          "border border-white/15 bg-[#1D2129]/80 text-[#F7F8FA] hover:border-[#FF6B3D]/50 hover:bg-[#13181F] hover:text-white",
      },
      size: {
        sm: "h-9 px-3 text-xs rounded-lg",
        md: "h-11 px-5 text-sm",
        lg: "h-12 px-6 text-base rounded-xl",
      },
    },
    defaultVariants: {
      variant: "primary",
      size: "md",
    },
  },
);

type ButtonProps = PropsWithChildren<
  ButtonHTMLAttributes<HTMLButtonElement> & VariantProps<typeof buttonVariants>
>;

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, size, variant, ...props }, ref) => {
    return (
      <button
        ref={ref}
        className={cn(buttonVariants({ className, size, variant }))}
        {...props}
      />
    );
  },
);

Button.displayName = "Button";
