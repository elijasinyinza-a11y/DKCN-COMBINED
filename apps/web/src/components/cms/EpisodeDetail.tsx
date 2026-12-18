import Link from "next/link";
import { notFound } from "next/navigation";
import { Container, Eyebrow } from "@dkcn/ui";
import { formatDate, getEpisode, getEpisodes, mediaProgrammes, programmeLabels } from "@dkcn/content";
import { EpisodeCard } from "./EpisodeCard";
import { Media } from "./Media";
import { RichText } from "./RichText";
import { YouTubeEmbed } from "./YouTubeEmbed";
import { SectionHead } from "@/components/SectionHead";
import { WeeklyKey } from "@/components/home/WeeklyKey";

export async function EpisodeDetail({ slug, backHref, backLabel }: { slug: string; backHref: string; backLabel: string }) {
  const episode = await getEpisode(slug);
  if (!episode) notFound();
  const more = (await getEpisodes({ programme: episode.programme, limit: 4 })).filter((e) => e.slug !== slug).slice(0, 3);

  return (
    <>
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
