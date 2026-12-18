import Link from "next/link";
import { Container } from "@dkcn/ui";
import { mainNav } from "@dkcn/content";
import { Logo } from "./Logo";
import { MobileMenu } from "./MobileMenu";
import { DismissMenus } from "./DismissMenus";
import { ReadingProgress } from "./ReadingProgress";

function SearchLink({ className }: { className: string }) {
  return (
    <Link href="/search" aria-label="Search" className={className}>
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
        <circle cx="11" cy="11" r="7" />
        <path d="M20 20l-4.2-4.2" />
      </svg>
    </Link>
  );
}

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-ink text-white shadow-[0_8px_30px_rgba(0,0,0,0.16)]">
      <Container className="flex items-center justify-between gap-6 py-4">
        <Logo light />
        <nav id="main-nav" aria-label="Main" className="hidden lg:block">
          <DismissMenus navId="main-nav" />
          <ul className="flex items-center gap-1">
            {mainNav.map((group, i) => (
              <li key={group.label} className="group relative">
                <Link
                  href={group.href}
                  className="block whitespace-nowrap rounded-sm px-2.5 py-2 text-[13px] font-semibold uppercase tracking-[0.12em] xl:px-3 text-white/85 transition hover:bg-white/10 hover:text-white"
                >
                  {group.label}
                </Link>
                {group.children.length > 0 && (
                  <ul className={`invisible absolute ${i >= mainNav.length - 2 ? "right-0" : "left-0"} top-full min-w-60 translate-y-1 rounded-sm border border-white/10 bg-ink-soft p-2 opacity-0 shadow-xl transition group-focus-within:visible group-focus-within:translate-y-0 group-focus-within:opacity-100 group-hover:visible group-hover:translate-y-0 group-hover:opacity-100`}>
                    {group.children.map((c) => (
                      <li key={c.href + c.label}>
                        <Link href={c.href} className="block rounded-sm px-3 py-2 text-sm text-white/85 transition hover:bg-white/10 hover:text-white">
                          {c.label}
                        </Link>
                      </li>
                    ))}
                  </ul>
                )}
              </li>
            ))}
            <li>
              <SearchLink className="flex h-10 w-10 items-center justify-center rounded-sm text-white/85 transition hover:bg-white/10 hover:text-white" />
            </li>
            <li className="ml-2">
              <Link href="/partner/give" className="inline-flex items-center justify-center bg-gold px-6 py-3 text-[12px] font-bold uppercase tracking-[0.13em] text-white transition hover:bg-gold-deep hover:text-white">
                Give
              </Link>
            </li>
          </ul>
        </nav>
        <div className="flex items-center gap-2 lg:hidden">
          <SearchLink className="flex h-11 w-11 items-center justify-center rounded-sm border border-white/25 text-white transition hover:bg-white/10 hover:text-white" />
          <MobileMenu groups={mainNav} />
        </div>
      </Container>
      <ReadingProgress />
    </header>
  );
}
