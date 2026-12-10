import Link from "next/link";
import { Container } from "@dkcn/ui";
import { getSiteSettings, legalLinks, mainNav, site } from "@dkcn/content";
import { SocialLinks } from "../SocialLinks";
import { Logo } from "./Logo";

export async function SiteFooter() {
  const year = new Date().getFullYear();
  const settings = await getSiteSettings();
  return (
    <footer className="bg-ink text-sm text-cream-muted">
      <Container className="grid grid-cols-2 gap-8 py-16 sm:grid-cols-3 lg:grid-cols-8">
        <div className="col-span-2 flex flex-col gap-3 sm:col-span-3 lg:col-span-2">
          <Logo light />
          <p className="leading-relaxed">{site.motto}</p>
          <div className="mt-2">
            <SocialLinks settings={settings} tone="dark" label="Follow DKCN" />
          </div>
        </div>
        {mainNav.map((g) => (
          <div key={g.label} className="flex flex-col gap-2.5">
            <span className="font-semibold text-cream">{g.label}</span>
            {g.children.map((c) => (
              <Link key={c.href + c.label} href={c.href} className="text-cream-muted hover:text-white">
                {c.label}
              </Link>
            ))}
          </div>
        ))}
      </Container>
      <div className="border-t border-[#2e271d]">
        <Container className="flex flex-wrap justify-between gap-4 py-6 text-[13px] text-[#a99c84]">
          <span>© {year} {site.name}</span>
          <span className="flex gap-5">
            {legalLinks.map((l) => (
              <Link key={l.href} href={l.href} className="text-[#a99c84] hover:text-white">
                {l.label}
              </Link>
            ))}
          </span>
        </Container>
      </div>
    </footer>
  );
}
