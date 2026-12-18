import Link from "next/link";
import { Container, Eyebrow } from "@dkcn/ui";
import { getMissionAreas } from "@dkcn/content";
import { Button } from "@/components/Button";

/** City Builders' Circle and Global Missions side by side. */
export async function CommunityAndMissions() {
  const areas = (await getMissionAreas()).slice(0, 4);
  return (
    <section aria-label="Community and missions" className="py-16 sm:py-20">
      <Container className="grid gap-6 lg:grid-cols-2">
        <div aria-labelledby="circle" className="flex flex-col items-start gap-4 bg-ink p-8 text-white sm:p-10">
          <Eyebrow tone="ondark">Community</Eyebrow>
          <h2 id="circle" className="font-display text-4xl font-semibold leading-tight">City Builders&apos; Circle.</h2>
          <p className="leading-relaxed text-cream-muted">
            Training for entrepreneurs and a network of members. General membership includes the DKCN library, learning materials and discounts on conferences and seminars; Premium adds investment, financing and business opportunities.
          </p>
          <div className="mt-auto flex flex-wrap gap-3 pt-2">
            <Button href="/city-builders">Find out more</Button>
            <Button href="/city-builders/join" variant="outline-light">Apply to join</Button>
          </div>
        </div>
        <div aria-labelledby="missions" className="flex flex-col items-start gap-4 border border-line bg-white p-8 sm:p-10">
          <Eyebrow tone="red">Divine Keys Global Missions</Eyebrow>
          <h2 id="missions" className="font-display text-4xl font-semibold leading-tight text-ink">Reaching the areas of need.</h2>
          {areas.length > 0 ? (
            <ul className="w-full">
              {areas.map((a) => (
                <li key={a._id} className="border-b border-line last:border-b-0">
                  <Link href={`/missions/${a.slug}`} className="group flex items-start justify-between gap-4 py-4 text-text hover:text-text">
                    <span className="flex flex-col gap-1">
                      <span className="font-display text-xl font-bold group-hover:text-gold">{a.title}</span>
                      {a.summary && <span className="text-[15px] leading-relaxed text-muted">{a.summary}</span>}
                    </span>
                    <span className="text-gold" aria-hidden="true">→</span>
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className="leading-relaxed text-muted">Community outreach and humanitarian work.</p>
          )}
          <Link href="/missions" className="mt-auto border-b-2 border-gold pb-1 text-[13px] font-bold uppercase tracking-[0.12em] text-ink hover:text-gold">
            See mission stories →
          </Link>
        </div>
      </Container>
    </section>
  );
}
