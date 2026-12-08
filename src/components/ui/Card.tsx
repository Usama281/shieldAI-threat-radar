import clsx from "clsx";
import type { ComponentPropsWithoutRef } from "react";

export function Card({
  children,
  className,
  ...props
}: ComponentPropsWithoutRef<"section">) {
  return (
    <section
      {...props}
      className={clsx(
        "rounded-3xl border border-slate-800 bg-slate-950/85 p-5 shadow-xl shadow-black/20",
        className
      )}
    >
      {children}
    </section>
  );
}