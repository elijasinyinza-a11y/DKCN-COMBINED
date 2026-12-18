import { Hero } from "@/components/home/Hero";
import { TodaysKeyStrip } from "@/components/home/TodaysKeyStrip";
import { LatestNews } from "@/components/home/LatestNews";
import { DkcnTv } from "@/components/home/DkcnTv";
import { NewBooks } from "@/components/home/NewBooks";
import { ReadSection } from "@/components/home/ReadSection";
import { CommunityAndMissions } from "@/components/home/CommunityAndMissions";
import { PartnerBand } from "@/components/home/PartnerBand";
import { WeeklyKey } from "@/components/home/WeeklyKey";
import { JsonLd, siteUrl } from "@/components/JsonLd";
import { activeSocials, getSiteSettings, site } from "@dkcn/content";

const orgLd = (sameAs: string[]) => ({
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": `${siteUrl}/#organization`,
      name: site.name,
      alternateName: site.shortName,
      slogan: site.motto,
      description: site.mission,
      url: siteUrl,
      logo: `${siteUrl}/icon-512.png`,
      ...(sameAs.length ? { sameAs } : {}),
    },
    { "@type": "WebSite", "@id": `${siteUrl}/#website`, name: site.name, url: siteUrl, publisher: { "@id": `${siteUrl}/#organization` } },
  ],
});

export default async function HomePage() {
  const settings = await getSiteSettings();
  return (
    <>
      <JsonLd data={orgLd(activeSocials(settings).map((s) => s.url))} />
      <Hero />
      <TodaysKeyStrip />
      <LatestNews />
      <DkcnTv />
      <NewBooks />
      <ReadSection />
      <CommunityAndMissions />
      <PartnerBand />
      <WeeklyKey />
    </>
  );
}
