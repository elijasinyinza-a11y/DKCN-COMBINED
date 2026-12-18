import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Container, Eyebrow } from "@dkcn/ui";
import { formatDate, getNewsStory, newsSectionLabel, site, youtubeId } from "@dkcn/content";
import { JsonLd, siteUrl } from "@/components/JsonLd";
import { NewsImage, newsShareImage, newsVideoThumbnail } from "@/components/cms/NewsImage";
import { YouTubeEmbed } from "@/components/cms/YouTubeEmbed";
import { RichText } from "@/components/cms/RichText";
import { ShareLinks } from "@/components/ShareLinks";
import { WeeklyKey } from "@/components/home/WeeklyKey";

type Props = { params: Promise<{ slug: string }> };

/** Pages are rendered on first visit, then cached and refreshed by revalidation. */
export function generateStaticParams() {
  return [];
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const s = await getNewsStory((await params).slug);
  if (!s) return {};
  const img = newsShareImage(s);
  return {
    title: s.title,
    description: s.summary,
    ...(s.candidate ? { robots: { index: false, follow: false } } : {}),
    openGraph: { type: "article", title: s.title, description: s.summary, publishedTime: s.date, ...(img ? { images: [{ url: img, width: 1200, height: 630 }] } : {}) },
  };
}

export default async function NewsStoryPage({ params }: Props) {
  const story = await getNewsStory((await params).slug);
  if (!story) notFound();
  const url = `${siteUrl}/watch/news/${story.slug}`;
  const videoId = youtubeId(story.videoUrl);
  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "NewsArticle",
          headline: story.title,
          description: story.summary,
          datePublished: story.date,
          dateline: story.place,
          author: { "@type": "Organization", name: story.byline ?? "DKCN News" },
          image: newsShareImage(story) ?? undefined,
          url,
          publisher: { "@type": "Organization", name: site.name, url: siteUrl },
          ...(videoId
            ? {
                video: {
                  "@type": "VideoObject",
                  name: story.title,
                  description: story.summary,
                  uploadDate: story.date,
                  thumbnailUrl: newsVideoThumbnail(story) ?? undefined,
                  embedUrl: `https://www.youtube-nocookie.com/embed/${videoId}`,
                },
              }
            : {}),
        }}
      />
      <article>
        <header className="border-b border-line bg-white">
          <Container className="py-12 sm:py-16">
            <Link href="/watch/news" className="text-sm">
              ← DKCN News
            </Link>
            <div className="mt-8 flex max-w-4xl flex-col gap-6">
              {story.candidate && (
                <p className="border-l-2 border-gold bg-sand p-4 text-sm text-muted">
                  Candidate story: shown on preview only. It goes on the live site once the editor approves it.
                </p>
              )}
              <Eyebrow>
                {newsSectionLabel(story.section)}
                {story.kind === "perspective" ? " · Kingdom Perspective (opinion)" : ""}
              </Eyebrow>
              <h1 className="font-display text-[2.6rem] font-semibold leading-[1.02] tracking-[-0.02em] sm:text-5xl lg:text-6xl">{story.title}</h1>
              <p className="text-sm text-subtle">
                {story.byline ?? "DKCN News"} · {story.place ? `${story.place}, ` : ""}
                {formatDate(story.date)}
              </p>
              <p className="text-lg leading-relaxed text-muted">{story.summary}</p>
            </div>
          </Container>
        </header>
        <Container className="py-12 sm:py-16">
          <div className="flex max-w-4xl flex-col gap-6">
            {videoId ? (
              <figure className="flex flex-col gap-2">
                <YouTubeEmbed url={story.videoUrl} title={story.title} />
                {story.videoCredit && <figcaption className="text-xs text-subtle">Video: {story.videoCredit}.</figcaption>}
              </figure>
            ) : (
              <NewsImage story={story} width={1200} priority caption />
            )}
            <RichText value={story.body} />
            {story.sources?.length ? (
              <section aria-labelledby="sources" className="flex flex-col gap-2 border-t border-line pt-6">
                <h2 id="sources" className="text-xs font-semibold uppercase tracking-[0.2em] text-gold-deep">
                  Sources
                </h2>
                <ul className="flex flex-col gap-1 text-[15px] text-muted">
                  {story.sources.map((src, i) => (
                    <li key={i}>
                      {src.url ? (
                        <a href={src.url} target="_blank" rel="noopener noreferrer" className="underline underline-offset-2">
                          {src.name}
                        </a>
                      ) : (
                        src.name
                      )}
                      {src.date ? `, ${formatDate(src.date)}` : ""}
                    </li>
                  ))}
                </ul>
              </section>
            ) : null}
            {story.correction && (
              <p className="rounded-sm border border-line bg-white p-4 text-[15px] text-muted">
                <strong className="text-text">Correction:</strong> {story.correction}
              </p>
            )}
            <p className="text-sm text-subtle">
              See something wrong? <Link href="/watch/news/send-a-story">Tell the news desk</Link>. Read <Link href="/watch/news/standards">our standards</Link>.
            </p>
            <ShareLinks url={url} text={story.title} />
          </div>
        </Container>
      </article>
      <WeeklyKey />
    </>
  );
}
