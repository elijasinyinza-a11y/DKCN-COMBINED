import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Container, Eyebrow } from "@dkcn/ui";
import { formatDate, getMissionStory } from "@dkcn/content";
import { Media } from "@/components/cms/Media";
import { RichText } from "@/components/cms/RichText";
import { SupportMissionsBand } from "@/components/missions/SupportMissionsBand";
import { WeeklyKey } from "@/components/home/WeeklyKey";

type Props = { params: Promise<{ slug: string }> };

/** Pages are rendered on first visit, then cached and refreshed by revalidation. */
export function generateStaticParams() {
  return [];
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const s = await getMissionStory((await params).slug);
  return s ? { title: s.title, description: s.excerpt } : {};
}

export default async function StoryPage({ params }: Props) {
  const story = await getMissionStory((await params).slug);
  if (!story) notFound();
  return (
    <>
      <article>
        <header className="border-b border-line bg-white">
          <Container className="py-12 sm:py-16">
            <Link href={story.area ? `/missions/${story.area.slug}` : "/missions"} className="text-sm">
              ← {story.area?.title ?? "Global Missions"}
            </Link>
            <div className="mt-8 flex max-w-4xl flex-col gap-6">
              <Eyebrow>
                {story.area?.title ? `${story.area.title} · ` : ""}
                {formatDate(story.date)}
              </Eyebrow>
              <h1 className="font-display text-[2.6rem] font-semibold leading-[1.02] tracking-[-0.02em] sm:text-5xl lg:text-6xl">{story.title}</h1>
            </div>
          </Container>
        </header>
        <Container className="py-12 sm:py-16">
          <div className="flex max-w-4xl flex-col gap-6">
            {story.image?.asset && <Media image={story.image} width={1200} priority />}
            <RichText value={story.body} />
          </div>
        </Container>
      </article>
      <SupportMissionsBand />
      <WeeklyKey />
    </>
  );
}
