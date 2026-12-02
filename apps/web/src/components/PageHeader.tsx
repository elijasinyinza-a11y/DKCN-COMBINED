import type { ReactNode } from "react";
import { Container, Eyebrow } from "@dkcn/ui";

export function PageHeader({ eyebrow, title, intro }: { eyebrow?: string; title: string; intro?: ReactNode }) {
  return (
    <section className="bg-ink text-cream">
      <Container className="flex flex-col gap-4 py-16 sm:py-20">
        {eyebrow && <Eyebrow tone="light">{eyebrow}</Eyebrow>}
        <h1 className="font-display text-4xl font-semibold leading-tight sm:text-6xl">{title}</h1>
        {intro && <p className="max-w-2xl text-lg leading-relaxed text-cream-muted">{intro}</p>}
      </Container>
    </section>
  );
}

/** Body for pages whose content arrives in a later sprint. */
export function ComingSoon({ sprint, children }: { sprint: string; children?: ReactNode }) {
  return (
    <Container className="py-16">
      <div className="max-w-2xl rounded-2xl border border-dashed border-gold-soft bg-white p-8">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-gold-deep">In progress · {sprint}</p>
        <div className="mt-3 leading-relaxed text-muted">{children ?? "This page is being built."}</div>
      </div>
    </Container>
  );
}
