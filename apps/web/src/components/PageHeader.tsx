import type { ReactNode } from "react";
import { Container, Eyebrow } from "@dkcn/ui";

export function PageHeader({ eyebrow, title, intro }: { eyebrow?: string; title: string; intro?: ReactNode }) {
  return (
    <section className="bg-white text-text">
      <Container className="flex flex-col gap-5 border-b border-line py-14 sm:py-20">
        {eyebrow && <Eyebrow tone="red">{eyebrow}</Eyebrow>}
        <h1 className="max-w-5xl font-display text-4xl font-normal leading-[1.08] tracking-[-0.025em] sm:text-6xl lg:text-7xl">{title}</h1>
        {intro && <p className="max-w-2xl text-base leading-relaxed text-muted sm:text-lg">{intro}</p>}
      </Container>
    </section>
  );
}

/** Body for pages whose content arrives in a later sprint. */
export function ComingSoon({ sprint, children }: { sprint: string; children?: ReactNode }) {
  return (
    <Container className="py-16">
      <div className="max-w-2xl border border-line bg-[#f5f5f5] p-8">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#c91f32]">In progress · {sprint}</p>
        <div className="mt-3 leading-relaxed text-muted">{children ?? "This page is being built."}</div>
      </div>
    </Container>
  );
}
