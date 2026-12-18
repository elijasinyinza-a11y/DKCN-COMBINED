import type { Metadata } from "next";
import Link from "next/link";
import { Container, Eyebrow } from "@dkcn/ui";
import { formatDate, getEpisodes, getNewsStories, newsSections, youtubeId, type Episode, type NewsSection, type NewsStory } from "@dkcn/content";
import { PageHeader } from "@/components/PageHeader";
import { BulletinCard } from "@/components/cms/BulletinCard";
import { EmptyState } from "@/components/cms/EmptyState";
import { NewsCard } from "@/components/cms/NewsCard";
import { YouTubeEmbed } from "@/components/cms/YouTubeEmbed";
import { WeeklyKey } from "@/components/home/WeeklyKey";

export const metadata: Metadata = {
  title: "DKCN News",
  description: "Accurate news from Zambia, Africa and the world, and what it means for believers.",
};

type Props = { searchParams: Promise<{ section?: string }> };

/** A DKCN News video: a bulletin (an episode) or a filmed story. */
type VideoItem = { kind: "bulletin"; date: string; episode: Episode } | { kind: "story"; date: string; story: NewsStory };

export default async function NewsPage({ searchParams }: Props) {
  const requested = (await searchParams).section;
  const videosView = requested === "videos";
  const section = newsSections.find((s) => s.value === requested)?.value as NewsSection | undefined;
  const [allStories, bulletins] = await Promise.all([getNewsStories(), getEpisodes({ programme: "news", limit: 30 })]);

  // Every DKCN News video, newest first: bulletins and stories that have a video.
  const videos: VideoItem[] = [
    ...bulletins.map((episode) => ({ kind: "bulletin" as const, date: episode.date, episode })),
    ...allStories.filter((s) => youtubeId(s.videoUrl)).map((story) => ({ kind: "story" as const, date: story.date, story })),
  ].sort((a, b) => b.date.localeCompare(a.date));

  const stories = section ? allStories.filter((s) => s.section === section) : allStories;
  const [lead, ...rest] = stories;
  // The latest bulletin leads the main view, playing on the page.
  const bulletin = !section && !videosView ? bulletins[0] : undefined;
  const chip = (active: boolean) =>
    `rounded-sm border px-4 py-1.5 text-sm font-semibold ${active ? "border-ink bg-ink text-white hover:text-cream" : "border-line bg-white text-text hover:text-text hover:border-gold"}`;
  const isAll = !section && !videosView;

  return (
    <>
      <PageHeader eyebrow="Watch" title="DKCN News" intro="Accurate news from Zambia, Africa and the world, and what it means for believers." />
      <Container className="flex flex-col gap-10 py-16 sm:py-20">
        <nav aria-label="News sections" className="flex flex-wrap gap-2">
          <Link href="/watch/news" className={chip(isAll)} aria-current={isAll ? "page" : undefined}>
            All
          </Link>
          {videos.length > 0 && (
            <Link href="/watch/news?section=videos" className={chip(videosView)} aria-current={videosView ? "page" : undefined}>
              Videos
            </Link>
          )}
          {newsSections.map((s) => (
            <Link key={s.value} href={`/watch/news?section=${s.value}`} className={chip(section === s.value)} aria-current={section === s.value ? "page" : undefined}>
              {s.label}
            </Link>
          ))}
        </nav>

        {bulletin && (
          <section aria-labelledby="latest-bulletin" className="grid items-center gap-6 bg-ink p-5 text-white sm:p-8 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
            {youtubeId(bulletin.videoUrl) ? (
              <YouTubeEmbed url={bulletin.videoUrl} title={bulletin.title} />
            ) : (
              <BulletinCard episode={bulletin} />
            )}
            <div className="flex flex-col gap-3">
              <Eyebrow tone="light">Latest bulletin</Eyebrow>
              <h2 id="latest-bulletin" className="font-display text-3xl font-semibold leading-tight tracking-tight">
                {bulletin.title}
              </h2>
              <p className="text-sm text-cream-muted">{formatDate(bulletin.date)}</p>
              {bulletin.summary && <p className="text-[15px] leading-relaxed text-cream-muted">{bulletin.summary}</p>}
              <Link href="/watch/news?section=videos" className="text-sm font-semibold text-red-ondark hover:text-white">
                All DKCN News videos →
              </Link>
            </div>
          </section>
        )}

        {videosView ? (
          videos.length > 0 ? (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {videos.map((v) =>
                v.kind === "bulletin" ? (
                  <BulletinCard key={v.episode._id} episode={v.episode} />
                ) : (
                  <NewsCard key={v.story._id} story={v.story} />
                ),
              )}
            </div>
          ) : (
            <EmptyState>DKCN News videos will appear here.</EmptyState>
          )
        ) : (
          <>
            {lead ? (
              <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
                <NewsCard story={lead} lead />
                {rest[0] && <NewsCard story={rest.shift()!} />}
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
          </>
        )}

        <div className="flex flex-col gap-3 rounded-sm border-t-2 border-gold-soft bg-white p-7 sm:flex-row sm:items-center sm:justify-between">
          <p className="max-w-xl text-[15px] leading-relaxed text-muted">
            Seen something your community should know about? Send it to the DKCN News desk. We check every tip before we publish.
          </p>
          <div className="flex flex-wrap gap-4 text-sm font-semibold">
            <Link href="/watch/news/send-a-story">Send us a story</Link>
            <Link href="/watch/news/standards">Our standards</Link>
          </div>
        </div>
      </Container>
      <WeeklyKey />
    </>
  );
}
