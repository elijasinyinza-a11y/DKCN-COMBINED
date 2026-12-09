import Image from "next/image";
import { Container } from "@dkcn/ui";
import { getSiteSettings, getTodaysKey, imageUrl, keyHref, site } from "@dkcn/content";
import { Button } from "@/components/Button";

/** Default hero photo: "Megachurch worship" by Nathan Fertig, Unsplash License. */
const DEFAULT_HERO = {
  src: "https://images.unsplash.com/photo-1573152958734-1922c188fba3?auto=format&fit=crop&w=1200&h=900&q=75",
  alt: "A congregation in worship with hands raised before a lit stage",
};

export async function Hero() {
  const [settings, todaysKey] = await Promise.all([getSiteSettings(), getTodaysKey()]);
  const studioSrc = imageUrl(settings.heroImage, 1200, 900);
  const hero = studioSrc ? { src: studioSrc, alt: settings.heroImage?.alt ?? DEFAULT_HERO.alt } : DEFAULT_HERO;
  return (
    <section className="bg-ink text-cream">
      <Container className="flex flex-wrap items-center gap-14 pb-28 pt-20 lg:pt-24">
        <div className="flex min-w-0 flex-[1_1_480px] flex-col gap-7">
          <span className="inline-flex items-center gap-2.5 self-start rounded-full border border-[#4a3e2c] px-3.5 py-1.5 text-[13px] text-[#e9dfc9]">
            <span className="h-2 w-2 rounded-full bg-live" aria-hidden="true" />
            DKCN-TV Live · {settings.nextBroadcast ?? "[Next broadcast time]"}
          </span>
          <h1 className="font-display text-5xl font-semibold leading-[1.02] sm:text-6xl lg:text-[76px]">{site.motto}</h1>
          <p className="max-w-xl text-lg leading-relaxed text-cream-muted">{site.mission}</p>
          <div className="flex flex-wrap gap-3.5">
            <Button href="/watch/live">Watch Live</Button>
            <Button href={todaysKey ? keyHref(todaysKey.date) : "/read"} variant="outline-light">
              Unlock Today&apos;s Key
            </Button>
          </div>
        </div>
        <Image
          src={hero.src}
          alt={hero.alt}
          width={1200}
          height={900}
          priority
          sizes="(min-width: 1024px) 560px, 100vw"
          className="aspect-[4/3] min-w-0 flex-[1_1_380px] rounded-xl border border-ink-line object-cover"
        />
      </Container>
    </section>
  );
}
