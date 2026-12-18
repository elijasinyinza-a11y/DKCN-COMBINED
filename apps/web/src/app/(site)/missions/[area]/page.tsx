import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Container } from "@dkcn/ui";
import { getMissionArea, getMissionAreas } from "@dkcn/content";
import { PageHeader } from "@/components/PageHeader";
import { RichText } from "@/components/cms/RichText";
import { StoryCard } from "@/components/cms/StoryCard";
import { EmptyState } from "@/components/cms/EmptyState";
import { Button } from "@/components/Button";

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
        <Container className="pt-14">
          <RichText value={area.body} />
        </Container>
      ) : null}
      <Container className="py-14">
        <h2 className="mb-6 font-display text-3xl font-semibold">Stories.</h2>
        {area.stories.length ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {area.stories.map((s) => (
              <StoryCard key={s._id} story={s} />
            ))}
          </div>
        ) : (
          <EmptyState>Stories from this work will appear here.</EmptyState>
        )}
        <div className="mt-12">
          <Button href="/partner/give">Support this work</Button>
        </div>
      </Container>
    </>
  );
}
