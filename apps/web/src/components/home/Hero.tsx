import Image from "next/image";
import Link from "next/link";
import { Container } from "@dkcn/ui";
import { formatDate, getSiteSettings, getTodaysKey, imageUrl, keyHref, site, todayInZambia } from "@dkcn/content";
import { Button } from "@/components/Button";

/** Default hero photo: "Megachurch worship" by Nathan Fertig, Unsplash License. */
const DEFAULT_HERO = {
  src: "https://images.unsplash.com/photo-1573152958734-1922c188fba3?auto=format&fit=crop&w=2000&h=1200&q=80",
  alt: "A congregation in worship with hands raised before a lit stage",
};

/** Compact opening: motto and actions on the left, today's key on the right, so the daily key shows without scrolling. */
export async function Hero() {
  const [settings, todaysKey] = await Promise.all([getSiteSettings(), getTodaysKey()]);
  const studioSrc = imageUrl(settings.heroImage, 2000, 1200);
  const hero = studioSrc ? { src: studioSrc, alt: settings.heroImage?.alt ?? DEFAULT_HERO.alt } : DEFAULT_HERO;
  const isToday = todaysKey?.date === todayInZambia();

  return (
    <section className="relative isolate overflow-hidden bg-ink text-white">
      <Image src={hero.src} alt={hero.alt} fill priority sizes="100vw" className="object-cover object-center" />
      <div className="absolute inset-0 bg-gradient-to-r from-ink via-ink/80 to-ink/40" aria-hidden="true" />

      <Container className="relative grid items-center gap-10 py-14 sm:py-16 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)] lg:gap-14 lg:py-20">
        <div className="flex flex-col items-start gap-5">
          <span className="inline-flex items-center gap-2.5 text-[11px] font-semibold uppercase tracking-[0.24em] text-white/85 sm:text-xs">
            <span className="h-2 w-2 rounded-full bg-gold-soft" aria-hidden="true" />
            DKCN-TV Live<span className="text-white/40">·</span>
            <span className="normal-case tracking-normal text-white/70">{settings.nextBroadcast ?? "Teachings on demand"}</span>
          </span>
          <h1 className="font-display text-[clamp(2.6rem,5vw,4.25rem)] font-semibold leading-[0.98] tracking-[-0.03em]">{site.motto}</h1>
          <p className="max-w-[560px] text-base leading-relaxed text-white/80 sm:text-lg">{site.mission}</p>
          <div className="flex flex-wrap gap-3 pt-1">
            <Button href="/watch/live">Watch Live</Button>
            <Button href="/watch" variant="outline-light">
              Watch on demand
            </Button>
          </div>
        </div>

        {todaysKey && (
          <section aria-labelledby="todays-key" className="flex flex-col gap-4 border-t-2 border-gold-soft bg-ink/85 p-7 backdrop-blur-sm sm:p-8">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h2 id="todays-key" className="text-xs font-semibold uppercase tracking-[0.22em] text-red-ondark">
                {isToday ? "Today's Key" : "Latest Key"}
              </h2>
              <span className="text-sm text-cream-muted">{formatDate(todaysKey.date)}</span>
            </div>
            <p className="font-display text-2xl font-semibold leading-tight">{todaysKey.title}</p>
            <blockquote className="font-display text-xl leading-snug text-white/85">&ldquo;{todaysKey.key}&rdquo;</blockquote>
            <p className="text-[13px] text-cream-muted">From Divine Keys for Spiritual Exploits</p>
            <Link href={keyHref(todaysKey.date)} className="self-start border-b-2 border-red-ondark pb-1 text-[13px] font-bold uppercase tracking-[0.12em] text-white hover:text-red-ondark">
              Unlock today&apos;s key →
            </Link>
          </section>
        )}
      </Container>
    </section>
  );
}
