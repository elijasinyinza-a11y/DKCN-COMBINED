import Link from "next/link";
import { Container, Eyebrow } from "@dkcn/ui";
import { destinationTiles } from "@dkcn/content";

export function Destinations() {
  return (
    <section aria-labelledby="destinations" className="pb-6 pt-24">
      <Container>
        <h2 id="destinations" className="mb-8 font-display text-4xl font-semibold sm:text-[44px]">
          Choose where to go
        </h2>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {destinationTiles.map((t) => (
            <Link
              key={t.href}
              href={t.href}
              className="flex min-h-36 flex-col gap-2.5 rounded-2xl border border-line bg-white p-7 text-text transition hover:-translate-y-0.5 hover:border-gold-soft hover:text-text hover:shadow-md"
            >
              <Eyebrow>{t.tag}</Eyebrow>
              <span className="font-display text-[28px] font-bold leading-tight">{t.title}</span>
              <span className="text-[15px] leading-relaxed text-muted">{t.text}</span>
            </Link>
          ))}
        </div>
      </Container>
    </section>
  );
}
