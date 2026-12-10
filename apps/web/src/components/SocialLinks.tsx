import { activeSocials, type SiteSettings } from "@dkcn/content";

/** DKCN's social accounts as text links (only those set in Site settings). Renders nothing when none are set. */
export function SocialLinks({ settings, tone = "light", label = "DKCN on social media" }: { settings: SiteSettings; tone?: "light" | "dark"; label?: string }) {
  const links = activeSocials(settings);
  if (!links.length) return null;
  const cls =
    tone === "dark"
      ? "inline-flex min-h-10 items-center rounded-full border border-ink-line px-4 text-[13px] font-semibold text-cream hover:bg-white/5 hover:text-white"
      : "inline-flex min-h-10 items-center rounded-full border border-line bg-white px-4 text-sm font-semibold text-text hover:border-gold-soft hover:text-text";
  return (
    <ul aria-label={label} className="flex flex-wrap gap-2">
      {links.map((l) => (
        <li key={l.key}>
          <a href={l.url} target="_blank" rel="noopener noreferrer me" className={cls}>
            {l.label}
            <span className="sr-only"> (opens in a new tab)</span>
          </a>
        </li>
      ))}
    </ul>
  );
}

/** "Chat on WhatsApp" button for the ministry number, or nothing if no number is set. */
export function WhatsAppButton({ href, children = "Chat on WhatsApp", className = "" }: { href: string | null; children?: React.ReactNode; className?: string }) {
  if (!href) return null;
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={`inline-flex min-h-11 items-center justify-center rounded-lg bg-ink px-5 text-sm font-semibold text-cream hover:text-white ${className}`}
    >
      {children}
      <span className="sr-only"> (opens WhatsApp)</span>
    </a>
  );
}
