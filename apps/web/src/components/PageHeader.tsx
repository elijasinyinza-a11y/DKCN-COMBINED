import type { ReactNode } from "react";
import { Container, Eyebrow } from "@dkcn/ui";

/** A heading ends in a full stop, SEERWIRE style, unless it already ends in punctuation. */
export const withStop = (t: string) => (/[.!?…:”"’')]$/.test(t.trim()) ? t : `${t}.`);

export function PageHeader({ eyebrow, title, intro }: { eyebrow?: string; title: string; intro?: ReactNode }) {
  return (
    <section className="border-b border-line bg-white text-text">
      <Container className="flex flex-col gap-5 py-12 sm:py-16">
        {eyebrow && <Eyebrow tone="red">{eyebrow}</Eyebrow>}
        <h1 className="max-w-5xl font-display text-[2.6rem] font-semibold leading-[1.02] tracking-[-0.02em] sm:text-6xl lg:text-[4.25rem]">{withStop(title)}</h1>
        {intro && <p className="max-w-2xl text-base leading-relaxed text-muted sm:text-lg">{intro}</p>}
      </Container>
    </section>
  );
}

/** Holding box for a part of a page that isn't open yet. Visitors see "Coming soon", never build notes. */
export function ComingSoon({ label = "Coming soon", children }: { label?: string; children?: ReactNode }) {
  return (
    <Container className="py-16">
      <div className="max-w-2xl rounded-sm border-t-2 border-gold-soft bg-white p-8">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-gold">{label}</p>
        <div className="mt-3 leading-relaxed text-muted">{children ?? "This page is being built."}</div>
      </div>
    </Container>
  );
}
