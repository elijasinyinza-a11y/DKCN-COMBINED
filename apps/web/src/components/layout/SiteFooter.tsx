import Link from "next/link";
import { Container } from "@dkcn/ui";
import { getSiteSettings, legalLinks, mainNav, site } from "@dkcn/content";
import { SocialLinks } from "../SocialLinks";
import { Logo } from "./Logo";

export async function SiteFooter() {
  const year = new Date().getFullYear();
  const settings = await getSiteSettings();
  return (
    <footer className="bg-[#090909] text-sm text-white/65">
      <Container className="grid grid-cols-2 gap-8 py-16 sm:grid-cols-3 lg:grid-cols-9">
        <div className="col-span-2 flex flex-col gap-3 sm:col-span-3 lg:col-span-2">
          <Logo light />
          <p className="max-w-xs leading-relaxed text-white/65">{site.motto}</p>
          <div className="mt-2">
            <SocialLinks settings={settings} tone="dark" label="Follow DKCN" />
          </div>
        </div>
        {mainNav.map((g) => (
          <div key={g.label} className="flex flex-col gap-2.5">
            <span className="font-semibold uppercase tracking-[0.1em] text-white">{g.label}</span>
            {g.children.map((c) => (
              <Link key={c.href + c.label} href={c.href} className="text-white/60 transition hover:text-white">{c.label}</Link>
            ))}
          </div>
        ))}
      </Container>
      <div className="border-t border-white/15">
        <Container className="flex flex-wrap justify-between gap-4 py-6 text-[13px] text-white/45">
          <span>© {year} {site.name}</span>
          <span className="flex gap-5">
            {legalLinks.map((l) => (
              <Link key={l.href} href={l.href} className="text-white/50 transition hover:text-white">{l.label}</Link>
            ))}
          </span>
        </Container>
      </div>
    </footer>
  );
}
