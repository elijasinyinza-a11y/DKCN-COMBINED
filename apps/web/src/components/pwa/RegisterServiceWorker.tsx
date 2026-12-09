"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

const isProd = process.env.NODE_ENV === "production";

/**
 * Registers the offline service worker in production, and saves each reading
 * page (/read/...) for offline use as it is opened. In-site links load pages
 * without a full page request, so the worker would not see them otherwise.
 */
export function RegisterServiceWorker() {
  const pathname = usePathname();

  useEffect(() => {
    if (!isProd || !("serviceWorker" in navigator)) return;
    if (window.location.pathname.startsWith("/studio")) return;
    navigator.serviceWorker.register("/sw.js", { scope: "/" }).catch(() => {
      /* offline reading is a bonus; ignore failures */
    });
  }, []);

  useEffect(() => {
    if (isProd && pathname?.startsWith("/read/")) saveForOffline([pathname]);
  }, [pathname]);

  return null;
}

/** Asks the service worker to save these reading pages for offline use. */
export function saveForOffline(urls: string[]) {
  if (typeof navigator === "undefined" || !("serviceWorker" in navigator) || !urls.length) return;
  navigator.serviceWorker.ready
    .then((reg) => reg.active?.postMessage({ type: "save-for-offline", urls }))
    .catch(() => {});
}
