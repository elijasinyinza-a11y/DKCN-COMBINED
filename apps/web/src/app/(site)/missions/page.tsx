import type { Metadata } from "next";
import Link from "next/link";
import { Container } from "@dkcn/ui";
import { getMissionAreas, getMissionStories } from "@dkcn/content";
import { PageHeader } from "@/components/PageHeader";
import { SectionHead } from "@/components/SectionHead";
import { CtaBand } from "@/components/CtaBand";
import { Media } from "@/components/cms/Media";
import { StoryCard } from "@/components/cms/StoryCard";
import { EmptyState } from "@/components/cms/EmptyState";
import { Button } from "@/components/Button";

export const metadata: Metadata = {
  title: "Global Missions",
  description: "Reaching the areas of need through community outreach and humanitarian work.",
};

export default async function MissionsPage() {
  const [areas, stories] = await Promise.all([getMissionAreas(), getMissionStories(9)]);
  return (
    <>
      <PageHeader
        eyebrow="Divine Keys Global Missions"
        title="Reaching the areas of need"
        intro="The ministry arm of DKCN: community outreach and humanitarian work in vulnerable communities."
      />
      <section aria-labelledby="serve" className="py-16 sm:py-20">
        <Container>
          <SectionHead id="serve" label="Mission areas" title="Where we serve." />
          <div className="grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
            {areas.map((a) => (
              <Link key={a._id} href={`/missions/${a.slug}`} className="group flex flex-col gap-3 text-text hover:text-text">
                <Media image={a.image} label="[Photo]" />
                <span className="font-display text-2xl font-bold group-hover:text-gold">{a.title}</span>
                <span className="text-[15px] leading-relaxed text-muted">{a.summary}</span>
              </Link>
            ))}
          </div>
        </Container>
      </section>
      <section aria-labelledby="stories" className="border-t border-line bg-white py-16 sm:py-20">
        <Container>
          <SectionHead id="stories" label="From the field" title="Mission stories." />
          {stories.length ? (
            <div className="grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
              {stories.map((s) => (
                <StoryCard key={s._id} story={s} />
              ))}
            </div>
          ) : (
            <EmptyState>Stories from mission work will appear here.</EmptyState>
          )}
        </Container>
      </section>
      <CtaBand
        id="support-missions"
        label="Support missions"
        title="Every gift directed to missions goes to missions."
        actions={
          <>
            <Button href="/partner/give">Support missions</Button>
            <Button href="/partner" variant="outline-light">Partner monthly</Button>
          </>
        }
        note="Mobile money (Airtel, MTN, Zamtel) or card"
      />
    </>
  );
}
