"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import type { NavGroup } from "@dkcn/content";

export function MobileMenu({ groups }: { groups: NavGroup[] }) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const button = useRef<HTMLButtonElement>(null);

  useEffect(() => setOpen(false), [pathname]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setOpen(false);
      button.current?.focus();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <div className="lg:hidden">
      <button
        ref={button}
        type="button"
        aria-expanded={open}
        aria-controls="mobile-menu"
        aria-label={open ? "Close menu" : "Open menu"}
        onClick={() => setOpen((o) => !o)}
        className="flex h-11 w-11 items-center justify-center rounded-md border border-white/25 text-white transition hover:bg-white/10"
      >
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
          {open ? <path d="M6 6l12 12M18 6L6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
        </svg>
      </button>
      {open && (
        <nav id="mobile-menu" aria-label="Main" className="absolute inset-x-0 top-full max-h-[calc(100dvh-7rem)] overflow-y-auto overscroll-contain border-b border-white/10 bg-[#090909] px-6 pb-8 pt-2 text-white shadow-2xl">
          {groups.map((g) => (
            <div key={g.label} className="border-b border-white/15 py-4">
              <Link href={g.href} aria-current={pathname === g.href ? "page" : undefined} className={g.label === "DKCN News" ? "inline-flex rounded-md bg-[#c91f32] px-4 py-2 font-sans text-lg font-bold uppercase tracking-[0.1em] text-white hover:bg-[#a91828]" : "font-display text-2xl font-semibold text-white aria-[current=page]:text-[#ef6672]"}>
                {g.label}
              </Link>
              <ul className="mt-2 grid gap-1">
                {g.children.map((c) => (
                  <li key={c.href + c.label}>
                    <Link href={c.href} aria-current={pathname === c.href ? "page" : undefined} className="block py-1.5 text-[15px] text-white/65 transition hover:text-white aria-[current=page]:font-semibold aria-[current=page]:text-[#ef6672]">
                      {c.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
          <Link href="/account/sign-up" className="mt-6 flex items-center justify-center bg-[#c91f32] px-5 py-3 text-xs font-bold uppercase tracking-[0.13em] text-white transition hover:bg-[#a91828]">
            Join DKCN
          </Link>
          <div className="mt-5 flex flex-wrap gap-x-5 gap-y-3 text-sm text-white/60">
            <Link href="/contact" className="hover:text-white">Contact</Link>
            <Link href="/account/sign-in" className="hover:text-white">Sign in</Link>
            <Link href="/partner/give" className="hover:text-white">Give</Link>
          </div>
        </nav>
      )}
    </div>
  );
}
