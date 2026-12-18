import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Container, Eyebrow } from "@dkcn/ui";
import { episodeHref, formatDate, getEpisode, getEpisodes, imageUrl, mediaProgrammes, programmeLabels, youtubeId, type Episode } from "@dkcn/content";
import { JsonLd, siteUrl } from "@/components/JsonLd";
import { EpisodeCard } from "./EpisodeCard";
import { Media } from "./Media";
import { RichText } from "./RichText";
import { YouTubeEmbed } from "./YouTubeEmbed";
import { SectionHead } from "@/components/SectionHead";
import { WeeklyKey } from "@/components/home/WeeklyKey";

/** The episode's still: its own thumbnail, else YouTube's. */
function episodeImage(e: Episode): string | null {
  const id = youtubeId(e.videoUrl);
  return imageUrl(e.thumbnail, 1280, 720) ?? (id ? `https://i.ytimg.com/vi/${id}/hqdefault.jpg` : null);
}

/** Page title, description and share preview for an episode page. `suffix` follows the title, e.g. "Music". */
export async function episodeMetadata(slug: string, suffix?: string): Promise<Metadata> {
  const e = await getEpisode(slug);
  if (!e) return {};
  const img = episodeImage(e);
  const description = e.summary ?? `${programmeLabels[e.programme]} from Divine Keys Christian Network.`;
  return {
    title: suffix ? `${e.title} · ${suffix}` : e.title,
    description,
    alternates: { canonical: episodeHref(e) },
    openGraph: { type: "video.episode", title: e.title, description, ...(img ? { images: [{ url: img, width: 1280, height: 720 }] } : {}) },
  };
}

/** schema.org VideoObject, so search engines can show the episode as a video. Only for episodes with a YouTube video. */
function videoLd(e: Episode): Record<string, unknown> | null {
  const id = youtubeId(e.videoUrl);
  const img = episodeImage(e);
  if (!id || !img || !/^\d{4}-\d{2}-\d{2}/.test(e.date)) return null;
  return {
    "@context": "https://schema.org",
    "@type": "VideoObject",
    name: e.title,
    description: e.summary ?? `${programmeLabels[e.programme]} from Divine Keys Christian Network.`,
    thumbnailUrl: [img],
    // A calendar day, given at noon Zambia time so no time zone moves it.
    uploadDate: e.date.length === 10 ? `${e.date}T12:00:00+02:00` : e.date,
    embedUrl: `https://www.youtube-nocookie.com/embed/${id}`,
    url: `${siteUrl}${episodeHref(e)}`,
    inLanguage: "en",
    publisher: { "@type": "Organization", name: "Divine Keys Christian Network", url: siteUrl },
    ...(e.artist ? { creator: { "@type": "PerformingGroup", name: e.artist } } : {}),
  };
}

export async function EpisodeDetail({ slug, backHref, backLabel }: { slug: string; backHref: string; backLabel: string }) {
  const episode = await getEpisode(slug);
  if (!episode) notFound();
  const more = (await getEpisodes({ programme: episode.programme, limit: 4 })).filter((e) => e.slug !== slug).slice(0, 3);

  const ld = videoLd(episode);

  return (
    <>
      {ld && <JsonLd data={ld} />}
      <section className="bg-ink pb-12 pt-10 text-cream">
        <Container className="flex flex-col gap-6">
          <Link href={backHref} className="text-sm text-gold-soft hover:text-gold-pale">
            ← {backLabel}
          </Link>
          {episode.videoUrl ? (
            <YouTubeEmbed url={episode.videoUrl} title={episode.title} />
          ) : (
            <Media image={episode.thumbnail} ratio="video" width={1200} dark label="[Video will appear here]" priority />
          )}
          <div className="flex flex-col gap-2">
            <Eyebrow tone="light">
              {programmeLabels[episode.programme]} · {formatDate(episode.date)}
            </Eyebrow>
            <h1 className="font-display text-[2.6rem] font-semibold leading-[1.02] tracking-[-0.02em] sm:text-5xl lg:text-6xl">{episode.title}</h1>
            {episode.artist && <p className="text-lg font-semibold text-cream">{episode.artist}</p>}
            {episode.summary && <p className="max-w-3xl text-lg leading-relaxed text-cream-muted">{episode.summary}</p>}
            {mediaProgrammes.includes(episode.programme) && (
              <p className="text-sm text-cream-muted">
                Produced by{" "}
                <Link href="/media" className="font-semibold text-gold-pale underline underline-offset-2 hover:text-cream">
                  Divine Keys Media
                </Link>
              </p>
            )}
          </div>
        </Container>
      </section>
      {episode.body?.length ? (
        <section className="py-12 sm:py-16">
          <Container>
            <div className="max-w-3xl">
              <RichText value={episode.body} />
            </div>
          </Container>
        </section>
      ) : null}
      {more.length > 0 && (
        <section aria-labelledby="more-episodes" className="border-t border-line bg-white py-16 sm:py-20">
          <Container>
            <SectionHead
              id="more-episodes"
              label={programmeLabels[episode.programme]}
              title={mediaProgrammes.includes(episode.programme) ? "More to watch" : "More episodes"}
              link={{ href: backHref, text: "See all" }}
            />
            <div className="grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
              {more.map((e) => (
                <EpisodeCard key={e._id} episode={e} />
              ))}
            </div>
          </Container>
        </section>
      )}
      <WeeklyKey />
    </>
  );
}
