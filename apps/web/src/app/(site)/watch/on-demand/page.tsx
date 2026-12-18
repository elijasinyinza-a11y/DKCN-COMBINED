import type { Metadata } from "next";
import Link from "next/link";
import { Container } from "@dkcn/ui";
import { getEpisodes, mediaProgrammes } from "@dkcn/content";
import { PageHeader } from "@/components/PageHeader";
import { SectionHead } from "@/components/SectionHead";
import { WeeklyKey } from "@/components/home/WeeklyKey";
import { EpisodeCard } from "@/components/cms/EpisodeCard";
import { EmptyState } from "@/components/cms/EmptyState";

export const metadata: Metadata = {
  title: "On Demand",
  description: "DKCN-TV teaching and programmes to watch whenever suits you.",
};

export default async function OnDemandPage() {
  // Music and Live Worship live under Divine Keys Media (/media).
  const episodes = await getEpisodes({ exclude: mediaProgrammes, limit: 100 });
  return (
    <>
      <PageHeader eyebrow="Watch" title="On Demand" intro="DKCN-TV teaching, Moments of Wisdom and DKCN News, to watch whenever suits you." />
      <section aria-labelledby="episodes" className="py-16 sm:py-20">
        <Container>
          <SectionHead id="episodes" label="DKCN-TV" title="All episodes" />
          <p className="mb-8 text-[15px] text-muted">
            Looking for music, worship services or concerts? They&apos;re under{" "}
            <Link href="/media" className="font-semibold underline underline-offset-2">
              Divine Keys Media
            </Link>
            .
          </p>
          {episodes.length ? (
            <div className="grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
              {episodes.map((e) => (
                <EpisodeCard key={e._id} episode={e} showProgramme />
              ))}
            </div>
          ) : (
            <EmptyState>Programmes will appear here.</EmptyState>
          )}
        </Container>
      </section>
      <WeeklyKey />
    </>
  );
}
