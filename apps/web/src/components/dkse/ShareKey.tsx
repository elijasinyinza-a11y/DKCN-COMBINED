"use client";

import { ShareLinks } from "../ShareLinks";

/** Share a key on WhatsApp, Facebook or X, or copy its link. */
export function ShareKey(props: { url: string; text: string; tone?: "light" | "dark" }) {
  return <ShareLinks {...props} label="Share this key" />;
}
