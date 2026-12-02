import { Hero } from "@/components/home/Hero";
import { TodaysKey } from "@/components/home/TodaysKey";
import { Destinations } from "@/components/home/Destinations";
import { MomentsOfWisdom } from "@/components/home/MomentsOfWisdom";
import { FeaturedBook } from "@/components/home/FeaturedBook";
import { Missions } from "@/components/home/Missions";
import { PartnerCta } from "@/components/home/PartnerCta";
import { AppAndNewsletter } from "@/components/home/AppAndNewsletter";

export default function HomePage() {
  return (
    <>
      <Hero />
      <TodaysKey />
      <Destinations />
      <MomentsOfWisdom />
      <FeaturedBook />
      <Missions />
      <PartnerCta />
      <AppAndNewsletter />
    </>
  );
}
