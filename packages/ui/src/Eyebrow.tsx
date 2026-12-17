import type { ReactNode } from "react";
import { cn } from "./cn";

/** Small uppercase label that sits above headings. */
export function Eyebrow({ children, tone = "gold", className }: { children: ReactNode; tone?: "gold" | "light" | "red"; className?: string }) {
  return (
    <span
      className={cn(
        "text-xs font-semibold uppercase tracking-[0.2em]",
        tone === "red" ? "text-[#c91f32]" : tone === "gold" ? "text-gold-deep" : "text-white/70",
        className,
      )}
    >
      {children}
    </span>
  );
}
