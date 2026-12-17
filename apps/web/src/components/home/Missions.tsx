import Link from "next/link";
import { Container, Eyebrow } from "@dkcn/ui";
import { getMissionAreas } from "@dkcn/content";
import { Media } from "@/components/cms/Media";

export async function Missions() {
  const areas = await getMissionAreas();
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
        {areas.length > 0 ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {areas.slice(0, 4).map((m) => (
              <Link key={m._id} href={`/missions/${m.slug}`} className="flex flex-col gap-3.5 text-text hover:text-text">
                <Media image={m.image} label="[Photo]" width={560} />
                <span className="font-display text-[26px] font-bold">{m.title}</span>
                <span className="text-[15px] leading-relaxed text-muted">{m.summary}</span>
              </Link>
            ))}
          </div>
        ) : (
          <div className="flex flex-wrap items-center justify-between gap-5 border-y border-black/10 bg-[#f6f6f6] px-6 py-7 sm:px-8">
            <p className="max-w-2xl text-[15px] leading-relaxed text-black/65">
              Our mission areas and field stories will be featured here. Visit the missions page to learn more about the work.
            </p>
            <Link href="/missions" className="text-sm font-bold uppercase tracking-[0.1em] text-[#c91f32] hover:text-[#a91828]">
              Explore our missions →
            </Link>
          </div>
        )}
      </Container>
    </section>
  );
}
