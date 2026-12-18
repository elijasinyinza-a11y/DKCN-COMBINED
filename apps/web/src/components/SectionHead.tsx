import Link from "next/link";
import { Eyebrow } from "@dkcn/ui";
import { withStop } from "./PageHeader";

/** SEERWIRE-style section opening: red label, serif heading ending in a full stop, "View all" link on the right, thin rule. */
export function SectionHead({
  id,
  label,
  title,
  intro,
  link,
  tone = "light",
  className = "",
}: {
  id: string;
  label: string;
  title: string;
  intro?: string;
  link?: { href: string; text: string };
  tone?: "light" | "dark";
  className?: string;
}) {
  const dark = tone === "dark";
  return (
    <div className={`mb-8 flex ${className} flex-wrap items-end justify-between gap-x-8 gap-y-4 border-b pb-6 ${dark ? "border-white/15" : "border-line"}`}>
      <div className="flex max-w-3xl flex-col gap-2.5">
        <Eyebrow tone={dark ? "ondark" : "red"}>{label}</Eyebrow>
        <h2 id={id} className={`font-display text-4xl font-semibold leading-[1.05] tracking-[-0.01em] sm:text-5xl ${dark ? "text-white" : "text-ink"}`}>
          {withStop(title)}
        </h2>
        {intro && <p className={`max-w-2xl text-[17px] leading-relaxed ${dark ? "text-cream-muted" : "text-muted"}`}>{intro}</p>}
      </div>
      {link && (
        <Link
          href={link.href}
          className={`border-b-2 pb-1 text-[13px] font-bold uppercase tracking-[0.12em] ${dark ? "border-red-ondark text-white hover:text-red-ondark" : "border-gold text-ink hover:text-gold"}`}
        >
          {link.text} →
        </Link>
      )}
    </div>
  );
}
