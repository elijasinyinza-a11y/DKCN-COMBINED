import { Hero } from "@/components/home/Hero";
import { TodaysKey } from "@/components/home/TodaysKey";
import { Destinations } from "@/components/home/Destinations";
import { MomentsOfWisdom } from "@/components/home/MomentsOfWisdom";
import { FeaturedBook } from "@/components/home/FeaturedBook";
import { Missions } from "@/components/home/Missions";
import { CityBuildersCard } from "@/components/home/CityBuildersCard";
import { PartnerCta } from "@/components/home/PartnerCta";
import { AppAndNewsletter } from "@/components/home/AppAndNewsletter";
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
      <TodaysKey />
      <Destinations />
      <MomentsOfWisdom />
      <FeaturedBook />
      <Missions />
      <CityBuildersCard />
      <PartnerCta />
      <AppAndNewsletter />
    </>
  );
}
