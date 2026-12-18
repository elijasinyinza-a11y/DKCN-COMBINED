import type { ReactNode } from "react";
import { Container, Eyebrow } from "@dkcn/ui";
import { withStop } from "./PageHeader";

/** Full-width closing band (ink with a bright-red top rule, or sand), used at the foot of section pages. */
export function CtaBand({
  id,
  label,
  title,
  text,
  actions,
  note,
  tone = "dark",
}: {
  id: string;
  label: string;
  title: string;
  text?: ReactNode;
  actions: ReactNode;
  note?: string;
  tone?: "dark" | "sand";
}) {
  const dark = tone === "dark";
  return (
    <section aria-labelledby={id} className={dark ? "border-t-4 border-gold-soft bg-ink text-white" : "border-t border-line bg-sand text-ink"}>
      <Container className="flex flex-wrap items-center justify-between gap-10 py-16 sm:py-20">
        <div className="flex min-w-0 flex-[1_1_480px] flex-col gap-4">
          <Eyebrow tone={dark ? "ondark" : "red"}>{label}</Eyebrow>
          <h2 id={id} className="font-display text-4xl font-semibold leading-[1.05] sm:text-5xl">{withStop(title)}</h2>
          {text && <p className={`max-w-xl text-[17px] leading-relaxed ${dark ? "text-cream-muted" : "text-muted"}`}>{text}</p>}
        </div>
        <div className="flex w-full max-w-[280px] flex-col gap-3">
          {actions}
          {note && <span className={`text-center text-[13px] ${dark ? "text-cream-muted" : "text-subtle"}`}>{note}</span>}
        </div>
      </Container>
    </section>
  );
}
