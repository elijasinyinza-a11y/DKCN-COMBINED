import Image from "next/image";
import { Container } from "@dkcn/ui";
import { episodeHref, getEpisodes, getSiteSettings, imageUrl, site, youtubeId, type Episode } from "@dkcn/content";
import { Button } from "@/components/Button";

/** Default hero photo: "Megachurch worship" by Nathan Fertig, Unsplash License. */
const DEFAULT_HERO = {
  src: "https://images.unsplash.com/photo-1573152958734-1922c188fba3?auto=format&fit=crop&w=2000&h=1200&q=80",
  alt: "A congregation in worship with hands raised before a lit stage",
};

/** The latest episode with a YouTube video, for the "Watch the latest" button. */
async function getLatestVideoEpisode(): Promise<Episode | null> {
  const recent = await getEpisodes({ limit: 30 });
  return recent.find((e) => youtubeId(e.videoUrl)) ?? null;
}

/** Compact opening: motto and actions on the left, the hero photo on the right. */
export async function Hero() {
  const [settings, episode] = await Promise.all([getSiteSettings(), getLatestVideoEpisode()]);
  const studioSrc = imageUrl(settings.heroImage, 2000, 1200);
  const hero = studioSrc ? { src: studioSrc, alt: settings.heroImage?.alt ?? DEFAULT_HERO.alt } : DEFAULT_HERO;

  return (
    <section className="relative isolate overflow-hidden bg-ink text-white">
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

        <div className="overflow-hidden border-t-2 border-gold-soft shadow-[0_24px_60px_rgba(0,0,0,0.45)]">
          <Image src={hero.src} alt={hero.alt} width={1100} height={660} priority sizes="(min-width: 1024px) 50vw, 100vw" className="aspect-[5/3] w-full object-cover" />
        </div>
      </Container>
    </section>
  );
}
