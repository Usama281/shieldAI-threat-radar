import clsx from "clsx";
import type { ButtonHTMLAttributes, ReactNode } from "react";

export function Button({
  children,
  className,
  variant = "primary",
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & {
  children: ReactNode;
  variant?: "primary" | "secondary" | "danger";
}) {
  return (
    <button
      {...props}
      className={clsx(
        "inline-flex items-center justify-center gap-2 rounded-2xl px-5 py-3 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-60",
        variant === "primary" && "bg-cyan-400 text-slate-950 hover:bg-cyan-300",
        variant === "secondary" &&
          "border border-slate-700 bg-slate-900 text-slate-200 hover:border-cyan-400/50",
        variant === "danger" &&
          "border border-red-500/40 bg-red-500/10 text-red-200 hover:bg-red-500/15",
        className
      )}
    >
      {children}
    </button>
  );
}