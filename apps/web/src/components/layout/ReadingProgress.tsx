"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

/** Pages that are read top to bottom: chapters, news stories, articles, mission stories, daily keys. */
const READING = [
  /^\/read\/volumes\/[^/]+\/[^/]+$/,
  /^\/read\/books\/[^/]+\/[^/]+$/,
  /^\/read\/articles\/[^/]+$/,
  /^\/read\/keys\/\d{4}-\d{2}-\d{2}$/,
  /^\/watch\/news\/(?!send-a-story$|standards$)[^/]+$/,
  /^\/missions\/stories\/[^/]+$/,
];

/** Thin red line along the bottom of the sticky header showing how far down the page the reader is (SEERWIRE style). Decorative. */
export function ReadingProgress() {
  const pathname = usePathname();
  const active = READING.some((r) => r.test(pathname));
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    if (!active) return;
    let frame = 0;
    const update = () => {
      frame = 0;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      setProgress(max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, [active, pathname]);

  if (!active) return null;
  return (
    <span aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 block h-[3px]">
      <span className="block h-full origin-left bg-gold-soft" style={{ transform: `scaleX(${progress})` }} />
    </span>
  );
}
