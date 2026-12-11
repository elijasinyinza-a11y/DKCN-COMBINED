"use client";

import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { canReadWholeBook, type ChapterSource } from "@/lib/reading/actions";

const Access = createContext(false);

/**
 * Chapter lists are cached pages, the same for everyone. After the page loads,
 * this asks once whether the reader can open the whole book (subscription or
 * purchase); if so, the locks on its chapters are hidden.
 */
export function ReaderAccess({ source, children }: { source: ChapterSource; children: ReactNode }) {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    let live = true;
    canReadWholeBook({ type: source.type, slug: source.slug })
      .then((ok) => live && setOpen(ok))
      .catch(() => {});
    return () => {
      live = false;
    };
  }, [source.type, source.slug]);
  return <Access.Provider value={open}>{children}</Access.Provider>;
}

/** A small lock beside a subscribers-only chapter; nothing for readers who have access. */
export function LockMark() {
  const open = useContext(Access);
  if (open) return null;
  return (
    <span role="img" aria-label="Subscribers only" title="Subscribers only" className="shrink-0 self-center text-subtle">
      <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <rect x="4" y="11" width="16" height="10" rx="2" />
        <path d="M8 11V7a4 4 0 0 1 8 0v4" />
      </svg>
    </span>
  );
}
