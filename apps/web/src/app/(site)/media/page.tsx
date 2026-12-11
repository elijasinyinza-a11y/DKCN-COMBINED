import type { Metadata } from "next";
import Link from "next/link";
import { Container, Eyebrow } from "@dkcn/ui";
import { getEpisodes, getSiteSettings, whatsappChatHref } from "@dkcn/content";
import { PageHeader } from "@/components/PageHeader";
import { EpisodeCard } from "@/components/cms/EpisodeCard";
import { ContactForm } from "@/components/forms/ContactForm";
import { WhatsAppButton } from "@/components/SocialLinks";
import { isAdminConfigured } from "@/lib/supabase/admin";

export const metadata: Metadata = {
  title: "Divine Keys Media",
  description: "The media house of Divine Keys Christian Network: music videos and live worship services from our worship centres.",
};

const work = [
  {
    title: "Music Videos",
    text: "Music videos for artists, worship groups and singers.",
    href: "/watch/music-videos",
  },
  {
    title: "Worship Services",
    text: "Live worship services from our worship centres, streamed and recorded. Free to watch.",
    href: "/watch/worship",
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
        intro="The media house of Divine Keys Christian Network, producing music videos and live worship services from our worship centres."
      />

      <Container className="grid gap-5 py-14 sm:grid-cols-2">
        {work.map((w) => (
          <Link key={w.href} href={w.href} className="flex flex-col gap-2 rounded-2xl border border-line bg-white p-7 text-text hover:border-gold-soft hover:text-text">
            <span className="font-display text-3xl font-bold">{w.title}</span>
            <span className="text-[15px] leading-relaxed text-muted">{w.text}</span>
            <span className="mt-2 font-semibold text-gold-deep">Watch →</span>
          </Link>
        ))}
      </Container>

      {latest.length > 0 && (
        <Container className="pb-14">
          <Eyebrow>Latest productions</Eyebrow>
          <h2 className="mb-6 mt-2 font-display text-4xl font-semibold">Recently added</h2>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {latest.map((e) => (
              <EpisodeCard key={e._id} episode={e} showProgramme />
            ))}
          </div>
        </Container>
      )}

      <section id="work-with-us" aria-labelledby="work-with-us-title" className="scroll-mt-28 border-t border-line bg-[#f3ead9]">
        <Container className="grid items-start gap-10 py-16 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)]">
          <div className="flex flex-col gap-4">
            <Eyebrow>For artists, worship groups and singers</Eyebrow>
            <h2 id="work-with-us-title" className="font-display text-4xl font-semibold leading-tight">
              Work with Divine Keys Media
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
          <div className="rounded-2xl border border-line bg-white p-6 sm:p-8">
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
    </>
  );
}
