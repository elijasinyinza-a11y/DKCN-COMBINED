import Link from "next/link";
import { Container, Eyebrow } from "@dkcn/ui";
import { destinationTiles } from "@dkcn/content";

export function Destinations() {
  return (
    <section aria-labelledby="destinations" className="bg-white py-20 text-[#111] sm:py-24">
      <Container>
        <div className="mb-10 flex flex-wrap items-end justify-between gap-5 border-b border-black/10 pb-6">
          <div>
            <Eyebrow>Explore the network</Eyebrow>
            <h2 id="destinations" className="mt-2 max-w-2xl font-display text-3xl font-semibold leading-tight sm:text-4xl lg:text-[42px]">
              Find your place in the DKCN community.
            </h2>
          </div>
          <span className="text-xs font-semibold uppercase tracking-[0.16em] text-[#c91f32]">Discover / Connect / Grow</span>
        </div>
        <div className="grid gap-0 sm:grid-cols-2 lg:grid-cols-3">
          {destinationTiles.map((t, index) => (
            <Link
              key={t.href}
              href={t.href}
              className="group flex min-h-44 flex-col gap-3 border-b border-black/10 p-6 text-[#111] transition hover:bg-[#f6f6f6] sm:border-r sm:p-8 lg:min-h-48"
            >
              <span className="flex items-center justify-between">
                <Eyebrow>{t.tag}</Eyebrow>
                <span className="text-xs text-black/35">{String(index + 1).padStart(2, "0")}</span>
              </span>
              <span className="font-display text-[26px] font-semibold leading-tight transition group-hover:text-[#c91f32]">{t.title}</span>
              <span className="text-sm leading-relaxed text-black/65">{t.text}</span>
              <span className="mt-auto pt-2 text-xs font-bold uppercase tracking-[0.12em] text-[#c91f32]">Explore <span aria-hidden="true">→</span></span>
            </Link>
          ))}
        </div>
      </Container>
    </section>
  );
}
