import { InputHTMLAttributes, forwardRef } from "react";
import { clsx } from "clsx";

export const Input = forwardRef<HTMLInputElement, InputHTMLAttributes<HTMLInputElement>>(
  ({ className, ...props }, ref) => {
    return (
      <input
        ref={ref}
        className={clsx(
          "w-full rounded-lg bg-white/5 border border-white/10 px-3 py-2 text-sm text-slate-100 placeholder:text-slate-500",
          "focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/60 focus:border-primary/50",
          className
        )}
        {...props}
      />
    );
  }
);
Input.displayName = "Input";
