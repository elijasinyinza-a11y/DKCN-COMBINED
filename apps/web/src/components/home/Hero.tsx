import Image from "next/image";
import Link from "next/link";
import { Container } from "@dkcn/ui";
import { episodeHref, formatDate, getEpisodes, getSiteSettings, imageUrl, programmeLabels, site, youtubeId, type Episode } from "@dkcn/content";
import { Button } from "@/components/Button";
import { Media } from "@/components/cms/Media";
import { HeroVideo } from "./HeroVideo";

/** Default hero photo: "Megachurch worship" by Nathan Fertig, Unsplash License. */
const DEFAULT_HERO = {
  src: "https://images.unsplash.com/photo-1573152958734-1922c188fba3?auto=format&fit=crop&w=2000&h=1200&q=80",
  alt: "A congregation in worship with hands raised before a lit stage",
};

/** The episode shown at the top of the home page: the one chosen in Site settings, else the latest with a YouTube video. */
export async function getHeroEpisode(): Promise<Episode | null> {
  const settings = await getSiteSettings();
  if (settings.homeVideo && youtubeId(settings.homeVideo.videoUrl)) return settings.homeVideo;
  const recent = await getEpisodes({ limit: 30 });
  return recent.find((e) => youtubeId(e.videoUrl)) ?? null;
}

/** Compact opening: motto and actions on the left, a video (or the hero photo) on the right. */
export async function Hero() {
  const [settings, episode] = await Promise.all([getSiteSettings(), getHeroEpisode()]);
  const studioSrc = imageUrl(settings.heroImage, 2000, 1200);
  const hero = studioSrc ? { src: studioSrc, alt: settings.heroImage?.alt ?? DEFAULT_HERO.alt } : DEFAULT_HERO;
  const videoId = youtubeId(episode?.videoUrl);

  return (
    <section className="relative isolate overflow-hidden bg-ink text-white">
      {videoId && (
        <>
          <Image src={hero.src} alt="" fill priority sizes="100vw" className="object-cover object-center opacity-40" />
          <div className="absolute inset-0 bg-gradient-to-r from-ink via-ink/85 to-ink/60" aria-hidden="true" />
        </>
      )}

      <Container className="relative grid items-center gap-10 py-14 sm:py-16 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)] lg:gap-14 lg:py-20">
        <div className="flex flex-col items-start gap-5">
          <span className="inline-flex items-center gap-2.5 text-[11px] font-semibold uppercase tracking-[0.24em] text-white/85 sm:text-xs">
            <span className="h-2 w-2 rounded-full bg-gold-soft" aria-hidden="true" />
            DKCN-TV Live<span className="text-white/40">·</span>
            <span className="normal-case tracking-normal text-white/70">{settings.nextBroadcast ?? "Teachings on demand"}</span>
          </span>
          <h1 className="font-display text-[clamp(2.6rem,5vw,4.25rem)] font-semibold leading-[0.98] tracking-[-0.03em]">{site.motto}</h1>
          <p className="max-w-[560px] text-base leading-relaxed text-white/80 sm:text-lg">{site.mission}</p>
          <div className="flex flex-wrap gap-3 pt-1">
            {/* Until DKCN-TV Live has a stream set in Site settings, the first button opens the latest episode, not a "coming soon" page. */}
            {settings.liveStreamUrl || !episode ? (
              <Button href="/watch/live">Watch Live</Button>
            ) : (
              <Button href={episodeHref(episode)}>Watch the latest</Button>
            )}
            <Button href="/watch" variant="outline-light">
              Watch on demand
            </Button>
          </div>
        </div>

        {episode && videoId ? (
          <figure className="flex flex-col gap-4">
            <div className="overflow-hidden border-t-2 border-gold-soft shadow-[0_24px_60px_rgba(0,0,0,0.45)]">
              <HeroVideo id={videoId} title={episode.title}>
                <Media image={episode.thumbnail} videoUrl={episode.videoUrl} ratio="video" width={1100} priority dark label="" />
              </HeroVideo>
            </div>
            <figcaption className="flex flex-col gap-1.5">
              <span className="text-xs font-semibold uppercase tracking-[0.2em] text-red-ondark">
                {programmeLabels[episode.programme]} · {formatDate(episode.date)}
              </span>
              <Link href={episodeHref(episode)} className="font-display text-2xl font-semibold leading-tight text-white hover:text-red-ondark">
                {episode.title}
              </Link>
            </figcaption>
          </figure>
        ) : (
          <div className="overflow-hidden border-t-2 border-gold-soft shadow-[0_24px_60px_rgba(0,0,0,0.45)]">
            <Image src={hero.src} alt={hero.alt} width={1100} height={660} priority sizes="(min-width: 1024px) 50vw, 100vw" className="aspect-[5/3] w-full object-cover" />
          </div>
        )}
      </Container>
    </section>
  );
}
