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
        <nav id="mobile-menu" aria-label="Main" className="absolute inset-x-0 top-full max-h-[calc(100dvh-7rem)] overflow-y-auto overscroll-contain border-b border-white/10 bg-ink px-6 pb-8 pt-2 text-white shadow-2xl">
          {groups.map((g) => (
            <div key={g.label} className="border-b border-white/15 py-4">
              <Link href={g.href} aria-current={pathname === g.href ? "page" : undefined} className="font-display text-2xl font-semibold text-white aria-[current=page]:text-white">
                {g.label}
              </Link>
              <ul className="mt-2 grid gap-1">
                {g.children.map((c) => (
                  <li key={c.href + c.label}>
                    <Link href={c.href} aria-current={pathname === c.href ? "page" : undefined} className="block py-1.5 text-[15px] text-white/65 transition hover:text-white aria-[current=page]:font-semibold aria-[current=page]:text-red-ondark">
                      {c.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
          <Link href="/partner/give" className="mt-6 flex items-center justify-center whitespace-nowrap bg-gold px-5 py-3 text-xs font-bold uppercase tracking-[0.13em] text-white transition hover:bg-gold-deep hover:text-white">
            Give
          </Link>
          <div className="mt-5 flex flex-wrap gap-x-5 gap-y-3 text-sm text-white/60">
            <Link href="/account/sign-in" className="hover:text-white">Sign in</Link>
            <Link href="/about" className="hover:text-white">About</Link>
            <Link href="/about/statement-of-faith" className="hover:text-white">Statement of Faith</Link>
            <Link href="/contact" className="hover:text-white">Contact</Link>
          </div>
        </nav>
      )}
    </div>
  );
}
