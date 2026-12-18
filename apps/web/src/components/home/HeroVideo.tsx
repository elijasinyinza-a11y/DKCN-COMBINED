"use client";

import { useState, type ReactNode } from "react";

/**
 * Click-to-play YouTube player: shows the thumbnail (passed in as children) with a play
 * button, and loads the privacy-enhanced player only when the visitor presses play,
 * so the home page stays fast.
 */
export function HeroVideo({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  const [playing, setPlaying] = useState(false);
  if (playing) {
    return (
      <div className="aspect-video w-full bg-ink">
        <iframe
          src={`https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0`}
          title={title}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          allowFullScreen
          className="h-full w-full"
        />
      </div>
    );
  }
  return (
    <button type="button" onClick={() => setPlaying(true)} className="group relative block w-full cursor-pointer" aria-label={`Play video: ${title}`}>
      {children}
      <span className="absolute inset-0 bg-ink/20 transition group-hover:bg-ink/5" aria-hidden="true" />
      <span className="absolute inset-0 flex items-center justify-center" aria-hidden="true">
        <span className="flex h-20 w-20 items-center justify-center rounded-full bg-gold shadow-xl transition group-hover:scale-105 group-hover:bg-gold-soft">
          <svg width="30" height="30" viewBox="0 0 24 24" fill="#fff" className="ml-1"><path d="M8 5v14l11-7z" /></svg>
        </span>
      </span>
    </button>
  );
}
