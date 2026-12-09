"use client";

import { useEffect } from "react";
import { saveForOffline } from "./RegisterServiceWorker";

/** Saves the given reading pages for offline use when this component appears. */
export function SaveForOffline({ urls }: { urls: string[] }) {
  const key = urls.join("|");
  useEffect(() => {
    saveForOffline(key ? key.split("|") : []);
  }, [key]);
  return null;
}
