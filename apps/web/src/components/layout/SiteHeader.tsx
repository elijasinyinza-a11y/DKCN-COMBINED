import Link from "next/link";
import { Container } from "@dkcn/ui";
import { mainNav } from "@dkcn/content";
import { Logo } from "./Logo";
import { MobileMenu } from "./MobileMenu";
import { DismissMenus } from "./DismissMenus";

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-line bg-ivory/95 backdrop-blur">
      <Container className="flex items-center justify-between gap-6 py-4">
        <Logo />
        <nav id="main-nav" aria-label="Main" className="hidden lg:block">
          <DismissMenus navId="main-nav" />
          <ul className="flex items-center gap-1">
            {mainNav.map((group, i) => (
              <li key={group.label} className="group relative">
                <Link
                  href={group.href}
                  className="block rounded-md px-3 py-2 text-[15px] font-medium text-text hover:bg-sand hover:text-text"
                >
                  {group.label}
                </Link>
                <ul className={`invisible absolute ${i >= mainNav.length - 2 ? "right-0" : "left-0"} top-full min-w-60 translate-y-1 rounded-xl border border-line bg-white p-2 opacity-0 shadow-lg transition group-focus-within:visible group-focus-within:translate-y-0 group-focus-within:opacity-100 group-hover:visible group-hover:translate-y-0 group-hover:opacity-100`}>
                  {group.children.map((c) => (
                    <li key={c.href + c.label}>
                      <Link href={c.href} className="block rounded-md px-3 py-2 text-sm text-text hover:bg-sand hover:text-text">
                        {c.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </li>
            ))}
          </ul>
        </nav>
        <MobileMenu groups={mainNav} />
      </Container>
    </header>
  );
}
