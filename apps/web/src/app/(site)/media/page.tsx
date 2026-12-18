import type { Metadata } from "next";
import Link from "next/link";
import { Container, Eyebrow } from "@dkcn/ui";
import { getEpisodes, getSiteSettings, whatsappChatHref } from "@dkcn/content";
import { PageHeader } from "@/components/PageHeader";
import { SectionHead } from "@/components/SectionHead";
import { EpisodeCard } from "@/components/cms/EpisodeCard";
import { ContactForm } from "@/components/forms/ContactForm";
import { WhatsAppButton } from "@/components/SocialLinks";
import { isAdminConfigured } from "@/lib/supabase/admin";
import { WeeklyKey } from "@/components/home/WeeklyKey";

export const metadata: Metadata = {
  title: "Divine Keys Media",
  description: "The media house of Divine Keys Christian Network: music, and worship services and concerts recorded live.",
};

const work = [
  {
    title: "Music",
    text: "Music videos for artists, worship groups and singers.",
    href: "/media/music",
  },
  {
    title: "Live Worship",
    text: "Worship services from our worship centres and concerts, recorded live. Free to watch.",
    href: "/media/live-worship",
  },
];

export default async function MediaPage() {
  const [videos, worship, settings] = await Promise.all([
    getEpisodes({ programme: "music-videos", limit: 3 }),
    getEpisodes({ programme: "worship", limit: 3 }),
    getSiteSettings(),
  ]);
  const latest = [...videos, ...worship].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 3);
  const chat = whatsappChatHref(settings.whatsappNumber, "Hello Divine Keys Media, I'd like to talk about a production. ");

  return (
    <>
      <PageHeader
        eyebrow="Divine Keys Christian Network"
        title="Divine Keys Media"
        intro="The media house of Divine Keys Christian Network, producing music, and worship services and concerts recorded live."
      />

      <section aria-labelledby="what-we-make" className="py-16 sm:py-20">
        <Container>
          <SectionHead id="what-we-make" label="Productions" title="What we make." />
          <ul className="grid border-t border-line sm:grid-cols-2">
            {work.map((w) => (
              <li key={w.href} className="border-b border-line sm:[&:nth-child(odd)]:border-r">
                <Link href={w.href} className="group flex h-full flex-col gap-2 py-7 text-text hover:text-text sm:px-8">
                  <span className="font-display text-3xl font-bold group-hover:text-gold">{w.title}</span>
                  <span className="text-[15px] leading-relaxed text-muted">{w.text}</span>
                  <span className="mt-2 text-[13px] font-bold uppercase tracking-[0.12em] text-gold">Watch →</span>
                </Link>
              </li>
            ))}
          </ul>
        </Container>
      </section>

      {latest.length > 0 && (
        <section aria-labelledby="recent-media" className="border-t border-line bg-white py-16 sm:py-20">
          <Container>
            <SectionHead id="recent-media" label="Latest productions" title="Recently added." />
            <div className="grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
              {latest.map((e) => (
                <EpisodeCard key={e._id} episode={e} showProgramme />
              ))}
            </div>
          </Container>
        </section>
      )}

      <section id="work-with-us" aria-labelledby="work-with-us-title" className="scroll-mt-28 border-t border-line bg-sand">
        <Container className="grid items-start gap-10 py-16 sm:py-20 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)]">
          <div className="flex flex-col gap-4">
            <Eyebrow tone="red">For artists, worship groups and singers</Eyebrow>
            <h2 id="work-with-us-title" className="font-display text-4xl font-semibold leading-tight sm:text-5xl">
              Work with Divine Keys Media.
            </h2>
            <p className="text-lg leading-relaxed text-muted">
              Production for artists, worship groups and singers is a premium service. Tell us about your project and our team will get in touch to
              agree the details and fees.
            </p>
            {chat && (
              <div className="flex flex-col items-start gap-2">
                <p className="text-[15px] text-muted">Prefer WhatsApp?</p>
                <WhatsAppButton href={chat} />
              </div>
            )}
          </div>
          <div className="rounded-sm border-t-2 border-gold-soft bg-white p-6 sm:p-8">
            {isAdminConfigured ? (
              <ContactForm subject="Divine Keys Media production enquiry" />
            ) : (
              <p className="text-[15px] leading-relaxed text-muted">
                The enquiry form opens soon. Meanwhile, please reach us through the <Link href="/contact" className="font-semibold underline underline-offset-2">contact page</Link>.
              </p>
            )}
          </div>
        </Container>
      </section>
      <WeeklyKey />
    </>
  );
}
