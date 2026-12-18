import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Container } from "@dkcn/ui";
import { getMissionArea, getMissionAreas } from "@dkcn/content";
import { PageHeader } from "@/components/PageHeader";
import { RichText } from "@/components/cms/RichText";
import { StoryCard } from "@/components/cms/StoryCard";
import { EmptyState } from "@/components/cms/EmptyState";
import { SectionHead } from "@/components/SectionHead";
import { SupportMissionsBand } from "@/components/missions/SupportMissionsBand";
import { WeeklyKey } from "@/components/home/WeeklyKey";

type Props = { params: Promise<{ area: string }> };

export async function generateStaticParams() {
  return (await getMissionAreas()).map((a) => ({ area: a.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const a = await getMissionArea((await params).area);
  return a ? { title: a.title, description: a.summary } : {};
}

export default async function MissionAreaPage({ params }: Props) {
  const area = await getMissionArea((await params).area);
  if (!area) notFound();
  return (
    <>
      <PageHeader eyebrow="Divine Keys Global Missions" title={area.title} intro={area.summary} />
      {area.body?.length ? (
        <section className="border-b border-line bg-white">
          <Container className="py-12 sm:py-16">
            <div className="max-w-3xl">
              <RichText value={area.body} />
            </div>
          </Container>
        </section>
      ) : null}
      <section aria-labelledby="stories" className="py-16 sm:py-20">
        <Container>
          <SectionHead id="stories" label="From the field" title="Stories." />
          {area.stories.length ? (
            <div className="grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
              {area.stories.map((s) => (
                <StoryCard key={s._id} story={s} />
              ))}
            </div>
          ) : (
            <EmptyState>Stories from this work will appear here.</EmptyState>
          )}
        </Container>
      </section>
      <SupportMissionsBand />
      <WeeklyKey />
    </>
  );
}
