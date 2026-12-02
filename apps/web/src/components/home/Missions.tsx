import Link from "next/link";
import { Container, Eyebrow, Placeholder } from "@dkcn/ui";
import { missionAreas } from "@dkcn/content";

export function Missions() {
  return (
    <section aria-labelledby="missions" className="py-24">
      <Container>
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div className="flex max-w-2xl flex-col gap-2">
            <Eyebrow>Divine Keys Global Missions</Eyebrow>
            <h2 id="missions" className="font-display text-4xl font-semibold leading-tight sm:text-5xl">
              Reaching the areas of need
            </h2>
          </div>
          <Link href="/missions" className="text-[15px] font-semibold">
            See mission stories →
          </Link>
        </div>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {missionAreas.slice(0, 4).map((m) => (
            <Link key={m.slug} href={`/missions/${m.slug}`} className="flex flex-col gap-3.5 text-text hover:text-text">
              <Placeholder label="[Photo]" className="aspect-[4/3]" />
              <span className="font-display text-[26px] font-bold">{m.title}</span>
              <span className="text-[15px] leading-relaxed text-muted">{m.text}</span>
            </Link>
          ))}
        </div>
      </Container>
    </section>
  );
}
