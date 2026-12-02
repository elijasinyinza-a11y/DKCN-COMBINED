"use client";

import { useState } from "react";

/** Share a key on WhatsApp or Facebook, or copy its link. */
export function ShareKey({ url, text, tone = "light" }: { url: string; text: string; tone?: "light" | "dark" }) {
  const [copied, setCopied] = useState(false);
  const message = `${text}\n\n${url}`;
  const base =
    tone === "dark"
      ? "border-ink-line text-cream hover:bg-white/5 hover:text-white"
      : "border-line bg-white text-text hover:border-gold-soft hover:text-text";
  const cls = `inline-flex min-h-11 items-center gap-2 rounded-lg border px-4 text-sm font-semibold transition ${base}`;

  async function copy() {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      window.prompt("Copy this link:", url);
    }
  }

  return (
    <div className="flex flex-wrap items-center gap-2.5">
      <a className={cls} href={`https://wa.me/?text=${encodeURIComponent(message)}`} target="_blank" rel="noopener noreferrer">
        Share on WhatsApp
      </a>
      <a className={cls} href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`} target="_blank" rel="noopener noreferrer">
        Facebook
      </a>
      <button type="button" className={cls} onClick={copy} aria-live="polite">
        {copied ? "Link copied" : "Copy link"}
      </button>
    </div>
  );
}
