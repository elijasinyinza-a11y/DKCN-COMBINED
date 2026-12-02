import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Container, Eyebrow } from "@dkcn/ui";
import { formatDate, getMissionStory } from "@dkcn/content";
import { Media } from "@/components/cms/Media";
import { RichText } from "@/components/cms/RichText";
import { Button } from "@/components/Button";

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
    <Container className="py-14">
      <Link href={story.area ? `/missions/${story.area.slug}` : "/missions"} className="text-sm">
        ← {story.area?.title ?? "Global Missions"}
      </Link>
      <article className="mt-8 flex flex-col gap-6">
        <Eyebrow>
          {story.area?.title ? `${story.area.title} · ` : ""}
          {formatDate(story.date)}
        </Eyebrow>
        <h1 className="max-w-4xl font-display text-4xl font-semibold leading-tight sm:text-5xl">{story.title}</h1>
        {story.image?.asset && <Media image={story.image} width={1200} priority />}
        <RichText value={story.body} />
        <div>
          <Button href="/partner/give">Support missions</Button>
        </div>
      </article>
    </Container>
  );
}
