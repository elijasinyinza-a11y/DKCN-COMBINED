"use client";

import { useEffect } from "react";

/**
 * Lets Escape close the desktop dropdown menus (they open on hover and focus).
 * The menus stay closed until focus moves to another item or the pointer leaves.
 */
export function DismissMenus({ navId }: { navId: string }) {
  useEffect(() => {
    const nav = document.getElementById(navId);
    if (!nav) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      nav.dataset.dismissed = "true";
      // Return focus from a submenu link to its top-level link.
      const active = document.activeElement as HTMLElement | null;
      const submenu = active?.closest("li > ul");
      if (submenu && nav.contains(submenu)) (submenu.parentElement?.querySelector(":scope > a") as HTMLElement | null)?.focus();
      // The focus move above fires focusin; clear only on later moves.
      requestAnimationFrame(() => nav.addEventListener("focusin", reset, { once: true }));
    };
    const reset = () => delete nav.dataset.dismissed;
    document.addEventListener("keydown", onKey);
    nav.addEventListener("pointerleave", reset);
    return () => {
      document.removeEventListener("keydown", onKey);
      nav.removeEventListener("pointerleave", reset);
      nav.removeEventListener("focusin", reset);
    };
  }, [navId]);
  return null;
}
