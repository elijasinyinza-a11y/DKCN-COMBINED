import Image from "next/image";
import { Container } from "@dkcn/ui";
import { getSiteSettings, getTodaysKey, imageUrl, keyHref, site } from "@dkcn/content";
import { Button } from "@/components/Button";

/** Default hero photo: "Megachurch worship" by Nathan Fertig, Unsplash License. */
const DEFAULT_HERO = {
  src: "https://images.unsplash.com/photo-1573152958734-1922c188fba3?auto=format&fit=crop&w=2000&h=1200&q=80",
  alt: "A congregation in worship with hands raised before a lit stage",
};

export async function Hero() {
  const [settings, todaysKey] = await Promise.all([getSiteSettings(), getTodaysKey()]);
  const studioSrc = imageUrl(settings.heroImage, 2000, 1200);
  const hero = studioSrc ? { src: studioSrc, alt: settings.heroImage?.alt ?? DEFAULT_HERO.alt } : DEFAULT_HERO;

  return (
    <section className="relative isolate min-h-[590px] overflow-hidden bg-[#090909] text-white sm:min-h-[640px] lg:min-h-[690px]">
      <Image
        src={hero.src}
        alt={hero.alt}
        fill
        priority
        sizes="100vw"
        className="object-cover object-center"
      />
      <div className="absolute inset-0 -z-0 bg-gradient-to-r from-black/90 via-black/65 to-black/20" aria-hidden="true" />
      <div className="absolute inset-0 -z-0 bg-gradient-to-t from-black/55 via-transparent to-black/10" aria-hidden="true" />

      <Container className="relative z-10 flex min-h-[590px] items-center py-20 sm:min-h-[640px] lg:min-h-[690px]">
        <div className="flex max-w-[790px] flex-col items-start gap-6 sm:gap-7">
          <span className="inline-flex items-center gap-2.5 border-l-2 border-[#d51f30] pl-3 text-[11px] font-semibold uppercase tracking-[0.24em] text-white/85 sm:text-xs">
            <span className="h-2 w-2 rounded-full bg-[#d51f30]" aria-hidden="true" />
            Faith · Truth · Transformation
          </span>

          <h1 className="max-w-[780px] font-display text-[clamp(2.65rem,5.2vw,4.35rem)] font-semibold leading-[0.99] tracking-[-0.035em] text-white">
            {site.motto}
          </h1>

          <p className="max-w-[590px] text-base leading-relaxed text-white/80 sm:text-lg">
            {site.mission}
          </p>

          <div className="flex flex-wrap gap-3 pt-1">
            <Button href="/watch/live">Watch Live</Button>
            <Button href={todaysKey ? keyHref(todaysKey.date) : "/read"} variant="outline-light">
              Unlock Today&apos;s Key
            </Button>
          </div>

          <p className="mt-2 text-xs tracking-wide text-white/65">
            DKCN-TV Live <span className="px-2 text-[#d51f30]">/</span>
            {settings.nextBroadcast ?? "Watch teachings on demand"}
          </p>
        </div>
      </Container>
    </section>
  );
}
