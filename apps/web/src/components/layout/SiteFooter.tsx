import Link from "next/link";
import { Container } from "@dkcn/ui";
import { getSiteSettings, legalLinks, mainNav, site, utilityLinks, whatsappChatHref } from "@dkcn/content";
import { SocialLinks } from "../SocialLinks";
import { Logo } from "./Logo";

export async function SiteFooter() {
  const year = new Date().getFullYear();
  const settings = await getSiteSettings();
  const chat = whatsappChatHref(settings.whatsappNumber, "Hello DKCN, ");
  return (
    <footer className="bg-ink text-sm text-white/65">
      <Container className="flex flex-col gap-8 border-b border-white/15 py-12 lg:flex-row lg:items-end lg:justify-between">
        <div className="flex flex-col gap-3">
          <Logo light />
          <p className="max-w-xs leading-relaxed text-white/65">{site.motto}</p>
        </div>
        <div className="flex flex-col gap-3 lg:items-end">
          <p className="font-semibold uppercase tracking-[0.1em] text-white">Get in touch</p>
          <div className="flex flex-wrap items-center gap-2 lg:justify-end">
            <Link href="/contact" className="inline-flex min-h-10 items-center rounded-sm border border-ink-line px-4 text-[13px] font-semibold text-cream hover:bg-white/5 hover:text-white">
              Contact us
            </Link>
            {chat && (
              <a href={chat} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-10 items-center rounded-sm border border-ink-line px-4 text-[13px] font-semibold text-cream hover:bg-white/5 hover:text-white">
                WhatsApp<span className="sr-only"> (opens WhatsApp)</span>
              </a>
            )}
            <SocialLinks settings={settings} tone="dark" label="Follow DKCN" />
          </div>
        </div>
      </Container>
      <Container className="grid grid-cols-2 gap-8 py-12 sm:grid-cols-4 lg:grid-cols-7">
        {[...mainNav, { label: "About", href: "/about", children: utilityLinks.filter((l) => l.href !== "/partner/login") }].map((g) => (
          <nav key={g.label} aria-label={`${g.label} links`} className="flex flex-col gap-2.5">
            <Link href={g.href} className="font-semibold uppercase tracking-[0.1em] text-white transition hover:text-red-ondark">{g.label}</Link>
            {(g.children.length ? g.children : [{ label: "Latest Stories", href: g.href }]).map((c) => (
              <Link key={c.href + c.label} href={c.href} className="text-white/60 transition hover:text-white">{c.label}</Link>
            ))}
          </nav>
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
