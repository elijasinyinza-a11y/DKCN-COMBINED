import type { Metadata } from "next";
import Link from "next/link";
import { Container, Eyebrow } from "@dkcn/ui";
import { destinationTiles, site } from "@dkcn/content";
import { PageHeader } from "@/components/PageHeader";
import { SectionHead } from "@/components/SectionHead";
import { PartnerBand } from "@/components/home/PartnerBand";
import { WeeklyKey } from "@/components/home/WeeklyKey";

export const metadata: Metadata = {
  title: "About",
  description: site.mission,
};

export default function AboutPage() {
  return (
    <>
      <PageHeader eyebrow="About DKCN" title={site.motto} intro="A multi-platform Christian media ministry spreading the word of God and impacting the world with the message of the Kingdom." />

      <section aria-labelledby="story" className="py-16 sm:py-20">
        <Container>
          <SectionHead id="story" label="Who we are" title="Our story." link={{ href: "/about/statement-of-faith", text: "Statement of Faith" }} />
          <div className="grid gap-12 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)] lg:gap-16">
            <div className="flex flex-col gap-6 font-display text-xl leading-relaxed text-text sm:text-[22px]">
              <p>
                The church will never be as effective riding on third-party educational, financial and media platforms as it
                would be when believers own the platforms. Divine Keys Christian Network exists to fill that gap: to empower
                believers to publish the message of the Lord Jesus Christ with clarity and ease, and to raise Kingdom citizens
                equipped to carry out their Kingdom mandate.
              </p>
              <p>
                DKCN is founded on the revelation that the world is at a spiritual turning point, where God is raising Kingdom
                ambassadors who will carry the banner of victory and demonstrate the reality of the Kingdom to the world.
              </p>
            </div>
            <dl className="flex flex-col border-t-2 border-gold-soft">
              <div className="flex flex-col gap-2 border-b border-line py-6">
                <dt><Eyebrow tone="red">Vision</Eyebrow></dt>
                <dd className="font-display text-2xl leading-snug">{site.vision}</dd>
              </div>
              <div className="flex flex-col gap-2 border-b border-line py-6">
                <dt><Eyebrow tone="red">Mission</Eyebrow></dt>
                <dd className="font-display text-2xl leading-snug">{site.mission}</dd>
              </div>
              <div className="flex flex-col gap-2 py-6">
                <dt><Eyebrow tone="red">Our objectives</Eyebrow></dt>
                <dd>
                  <ol className="list-decimal space-y-2 pl-5 leading-relaxed text-muted">
                    {site.objectives.map((o) => (
                      <li key={o}>{o}</li>
                    ))}
                  </ol>
                </dd>
              </div>
            </dl>
          </div>
        </Container>
      </section>

      <section aria-labelledby="network" className="border-t border-line bg-white py-16 sm:py-20">
        <Container>
          <SectionHead id="network" label="What we do" title="The network." intro="Media, teaching, publishing and missions — one network demonstrating Kingdom reality." />
          <ul className="grid border-t border-line sm:grid-cols-2 lg:grid-cols-3">
            {destinationTiles.map((t) => (
              <li key={t.href} className="border-b border-line sm:[&:nth-child(odd)]:border-r lg:[&:nth-child(odd)]:border-r-0 lg:[&:not(:nth-child(3n))]:border-r">
                <Link href={t.href} className="group flex h-full flex-col gap-2 p-6 text-text hover:text-text sm:p-8">
                  <span className="text-xs font-semibold uppercase tracking-[0.2em] text-gold">{t.tag}</span>
                  <span className="font-display text-2xl font-bold group-hover:text-gold">{t.title}</span>
                  <span className="text-[15px] leading-relaxed text-muted">{t.text}</span>
                </Link>
              </li>
            ))}
          </ul>
        </Container>
      </section>

      <PartnerBand />
      <WeeklyKey />
    </>
  );
}
