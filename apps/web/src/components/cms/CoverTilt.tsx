"use client";

import { useRef, type PointerEvent, type ReactNode } from "react";

/**
 * Tilts a book cover towards the mouse pointer (owner, 18 Dec 2026). It only
 * follows a mouse or trackpad, never touch, and stays still when the visitor
 * has asked their device to reduce motion. The tilt is read from CSS
 * variables by .book3d__body and .cover-tilt__face in globals.css.
 */
export function CoverTilt({ children, className }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const frame = useRef(0);

  function move(e: PointerEvent<HTMLDivElement>) {
    const el = ref.current;
    if (!el || e.pointerType !== "mouse" || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const r = el.getBoundingClientRect();
    const x = Math.min(Math.max((e.clientX - r.left) / r.width - 0.5, -0.5), 0.5);
    const y = Math.min(Math.max((e.clientY - r.top) / r.height - 0.5, -0.5), 0.5);
    cancelAnimationFrame(frame.current);
    frame.current = requestAnimationFrame(() => {
      el.style.setProperty("--tilt-y", `${(x * 18).toFixed(2)}deg`);
      el.style.setProperty("--tilt-x", `${(-y * 12).toFixed(2)}deg`);
      el.style.setProperty("--glare-x", `${((x + 0.5) * 100).toFixed(1)}%`);
      el.style.setProperty("--glare-y", `${((y + 0.5) * 100).toFixed(1)}%`);
      el.dataset.tilting = "";
    });
  }

  function leave() {
    const el = ref.current;
    if (!el) return;
    cancelAnimationFrame(frame.current);
    for (const v of ["--tilt-y", "--tilt-x", "--glare-x", "--glare-y"]) el.style.removeProperty(v);
    delete el.dataset.tilting;
  }

  return (
    <div ref={ref} className={className ? `cover-tilt ${className}` : "cover-tilt"} onPointerMove={move} onPointerLeave={leave}>
      {children}
    </div>
  );
}
