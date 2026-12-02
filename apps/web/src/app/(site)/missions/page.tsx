import type { Metadata } from "next";
import Link from "next/link";
import { Container, Eyebrow } from "@dkcn/ui";
import { getMissionAreas, getMissionStories } from "@dkcn/content";
import { PageHeader } from "@/components/PageHeader";
import { Media } from "@/components/cms/Media";
import { StoryCard } from "@/components/cms/StoryCard";
import { EmptyState } from "@/components/cms/EmptyState";
import { Button } from "@/components/Button";

export const metadata: Metadata = {
  title: "Global Missions",
  description: "Reaching the areas of need through evangelism, outreach and humanitarian work.",
};

export default async function MissionsPage() {
  const [areas, stories] = await Promise.all([getMissionAreas(), getMissionStories(9)]);
  return (
    <>
      <PageHeader
        eyebrow="Divine Keys Global Missions"
        title="Reaching the areas of need"
        intro="The ministry arm of DKCN: crusades, community outreach, scholarships, and humanitarian work in vulnerable communities."
      />
      <Container className="py-14">
        <h2 className="mb-6 font-display text-3xl font-semibold">Where we serve</h2>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {areas.map((a) => (
            <Link key={a._id} href={`/missions/${a.slug}`} className="flex flex-col gap-3 text-text hover:text-text">
              <Media image={a.image} label="[Photo]" />
              <span className="font-display text-2xl font-bold">{a.title}</span>
              <span className="text-[15px] leading-relaxed text-muted">{a.summary}</span>
            </Link>
          ))}
        </div>
      </Container>
      <Container className="pb-16">
        <Eyebrow>From the field</Eyebrow>
        <h2 className="mb-6 mt-2 font-display text-3xl font-semibold">Mission stories</h2>
        {stories.length ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {stories.map((s) => (
              <StoryCard key={s._id} story={s} />
            ))}
          </div>
        ) : (
          <EmptyState>Stories from mission work will appear here.</EmptyState>
        )}
      </Container>
      <section className="bg-ink text-cream">
        <Container className="flex flex-wrap items-center justify-between gap-6 py-14">
          <p className="max-w-xl font-display text-3xl font-semibold">Every gift directed to missions goes to missions.</p>
          <Button href="/partner/give">Support missions</Button>
        </Container>
      </section>
    </>
  );
}
