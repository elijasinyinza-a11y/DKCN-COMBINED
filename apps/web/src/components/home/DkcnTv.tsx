import Link from "next/link";
import { Container } from "@dkcn/ui";
import { episodeHref, formatDate, getEpisodes, mediaProgrammes } from "@dkcn/content";
import { Media } from "@/components/cms/Media";
import { Button } from "@/components/Button";
import { SectionHead } from "./SectionHead";
import { getHeroEpisode } from "./Hero";

const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

/** "DKCN-TV." — latest Moments of Wisdom episode, then a tile for each programme. */
export async function DkcnTv() {
  const [heroEpisode, wisdom, teaching, media] = await Promise.all([
    getHeroEpisode(),
    getEpisodes({ programme: "moments-of-wisdom", limit: 500 }),
    getEpisodes({ programme: "teaching", limit: 500 }),
    Promise.all(mediaProgrammes.map((p) => getEpisodes({ programme: p, limit: 500 }))).then((l) => l.flat()),
  ]);
  // Skip the episode already playing at the top of the page.
  const latest = wisdom.find((e) => e._id !== heroEpisode?._id);
  const tiles = [
    { title: "DKCN-TV Live", note: "On the broadcast schedule", href: "/watch/live" },
    { title: "Moments of Wisdom", note: plural(wisdom.length, "episode", "episodes"), href: "/watch/moments-of-wisdom" },
    { title: "On Demand", note: plural(teaching.length, "teaching", "teachings"), href: "/watch/on-demand" },
    { title: "Divine Keys Media", note: plural(media.length, "video", "videos"), href: "/media" },
  ];

  return (
    <section aria-labelledby="dkcn-tv" className="border-t border-line bg-white py-16 sm:py-20">
      <Container>
        <SectionHead id="dkcn-tv" label="Watch" title="DKCN-TV." intro="Teaching, worship and conversations from the Divine Keys Christian Network." link={{ href: "/watch", text: "Browse the library" }} />
        {latest && (
          <div className="grid items-center gap-8 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)] lg:gap-12">
            <Link href={episodeHref(latest)} className="relative block" aria-label={`Watch ${latest.title}`}>
              <Media image={latest.thumbnail} videoUrl={latest.videoUrl} ratio="video" width={1100} dark label="" />
              <span className="absolute inset-0 flex items-center justify-center" aria-hidden="true">
                <span className="flex h-[72px] w-[72px] items-center justify-center rounded-full bg-gold shadow-lg">
                  <svg width="26" height="26" viewBox="0 0 24 24" fill="#fff"><path d="M8 5v14l11-7z" /></svg>
                </span>
              </span>
            </Link>
            <div className="flex flex-col items-start gap-4">
              <span className="text-xs font-semibold uppercase tracking-[0.2em] text-gold">Moments of Wisdom</span>
              <span className="font-display text-3xl font-bold leading-tight sm:text-4xl">{latest.title}</span>
              {latest.summary && <p className="text-[17px] leading-relaxed text-muted">{latest.summary}</p>}
              <span className="text-sm text-subtle">{formatDate(latest.date)}</span>
              <Button href={episodeHref(latest)} variant="dark">Watch the episode →</Button>
            </div>
          </div>
        )}
        <ul className="mt-12 grid border-y border-line lg:grid-cols-4">
          {tiles.map((t) => (
            <li key={t.href} className="border-line [&:not(:last-child)]:border-b lg:[&:not(:last-child)]:border-b-0 lg:[&:not(:last-child)]:border-r">
              <Link href={t.href} className="group flex items-center justify-between gap-4 px-1 py-6 text-text hover:text-text sm:px-6">
                <span className="flex flex-col gap-1">
                  <span className="font-display text-2xl font-bold group-hover:text-gold">{t.title}</span>
                  <span className="text-sm text-subtle">{t.note}</span>
                </span>
                <span className="text-xl text-gold" aria-hidden="true">→</span>
              </Link>
            </li>
          ))}
        </ul>
      </Container>
    </section>
  );
}
