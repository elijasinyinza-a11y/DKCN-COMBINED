import type { Metadata } from "next";
import { Container, Eyebrow } from "@dkcn/ui";
import { site } from "@dkcn/content";
import { PageHeader } from "@/components/PageHeader";

export const metadata: Metadata = {
  title: "About",
  description: site.mission,
};

export default function AboutPage() {
  return (
    <>
      <PageHeader eyebrow="About DKCN" title={site.motto} intro="A multi-platform Christian media ministry spreading the word of God and impacting the world with the message of the Kingdom." />
      <Container className="grid gap-12 py-16 lg:grid-cols-2">
        <div className="flex flex-col gap-6 text-[17px] leading-relaxed text-muted">
          <h2 className="font-display text-4xl font-semibold text-text">Our story</h2>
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
        <div className="flex flex-col gap-5">
          <div className="rounded-2xl border border-line bg-white p-7">
            <Eyebrow>Vision</Eyebrow>
            <p className="mt-2 font-display text-2xl leading-snug">{site.vision}</p>
          </div>
          <div className="rounded-2xl border border-line bg-white p-7">
            <Eyebrow>Mission</Eyebrow>
            <p className="mt-2 font-display text-2xl leading-snug">{site.mission}</p>
          </div>
          <div className="rounded-2xl border border-line bg-white p-7">
            <Eyebrow>Our objectives</Eyebrow>
            <ol className="mt-3 list-decimal space-y-2 pl-5 leading-relaxed text-muted">
              {site.objectives.map((o) => (
                <li key={o}>{o}</li>
              ))}
            </ol>
          </div>
        </div>
      </Container>
    </>
  );
}
