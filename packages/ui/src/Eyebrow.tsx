import type { ReactNode } from "react";
import { cn } from "./cn";

/** Small uppercase label that sits above headings. */
export function Eyebrow({ children, tone = "gold", className }: { children: ReactNode; tone?: "gold" | "light"; className?: string }) {
  return (
    <span
      className={cn(
        "text-xs font-semibold uppercase tracking-[0.2em]",
        tone === "gold" ? "text-gold-deep" : "text-gold-soft",
        className,
      )}
    >
      {children}
    </span>
  );
}
