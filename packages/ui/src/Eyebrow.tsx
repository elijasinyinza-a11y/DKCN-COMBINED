import type { ReactNode } from "react";
import { cn } from "./cn";

/** Small uppercase label that sits above headings. */
export function Eyebrow({ children, tone = "gold", className }: { children: ReactNode; tone?: "gold" | "light" | "red" | "ondark"; className?: string }) {
  return (
    <span
      className={cn(
        "text-xs font-semibold uppercase tracking-[0.2em]",
        tone === "ondark" ? "text-red-ondark" : tone === "light" ? "text-white/70" : "text-gold",
        className,
      )}
    >
      {children}
    </span>
  );
}
