import type { Metadata } from "next";
import Link from "next/link";
import { Container, Eyebrow } from "@dkcn/ui";
import { getEpisodes, getNewsStories, newsSections, type NewsSection } from "@dkcn/content";
import { PageHeader } from "@/components/PageHeader";
import { EpisodeCard } from "@/components/cms/EpisodeCard";
import { EmptyState } from "@/components/cms/EmptyState";
import { NewsCard } from "@/components/cms/NewsCard";

export const metadata: Metadata = {
  title: "DKCN News",
  description: "Accurate news from Zambia, Africa and the world, and what it means for believers.",
};

type Props = { searchParams: Promise<{ section?: string }> };

export default async function NewsPage({ searchParams }: Props) {
  const requested = (await searchParams).section;
  const section = newsSections.find((s) => s.value === requested)?.value as NewsSection | undefined;
  const [stories, [bulletin]] = await Promise.all([getNewsStories({ section }), getEpisodes({ programme: "news", limit: 1 })]);
  const [lead, ...rest] = stories;
  const chip = (active: boolean) =>
    `rounded-full border px-4 py-1.5 text-sm font-semibold ${active ? "border-ink bg-ink text-cream hover:text-cream" : "border-line bg-white text-text hover:text-text hover:border-gold-soft"}`;

  return (
    <>
      <PageHeader eyebrow="Watch" title="DKCN News" intro="Accurate news from Zambia, Africa and the world, and what it means for believers." />
      <Container className="flex flex-col gap-10 py-14">
        <nav aria-label="News sections" className="flex flex-wrap gap-2">
          <Link href="/watch/news" className={chip(!section)} aria-current={!section ? "page" : undefined}>
            All
          </Link>
          {newsSections.map((s) => (
            <Link key={s.value} href={`/watch/news?section=${s.value}`} className={chip(section === s.value)} aria-current={section === s.value ? "page" : undefined}>
              {s.label}
            </Link>
          ))}
        </nav>

        {lead ? (
          <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
            <NewsCard story={lead} lead />
            {bulletin && !section ? (
              <div className="flex flex-col gap-3">
                <Eyebrow>Latest bulletin</Eyebrow>
                <EpisodeCard episode={bulletin} />
              </div>
            ) : (
              rest[0] && <NewsCard story={rest.shift()!} />
            )}
          </div>
        ) : (
          <EmptyState>{section ? "No stories in this section yet." : "News stories will appear here."}</EmptyState>
        )}

        {rest.length > 0 && (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {rest.map((s) => (
              <NewsCard key={s._id} story={s} />
            ))}
          </div>
        )}

        <div className="flex flex-col gap-3 rounded-2xl border border-line bg-white p-7 sm:flex-row sm:items-center sm:justify-between">
          <p className="max-w-xl text-[15px] leading-relaxed text-muted">
            Seen something your community should know about? Send it to the DKCN News desk. We check every tip before we publish.
          </p>
          <div className="flex flex-wrap gap-4 text-sm font-semibold">
            <Link href="/watch/news/send-a-story">Send us a story</Link>
            <Link href="/watch/news/standards">Our standards</Link>
          </div>
        </div>
      </Container>
    </>
  );
}
