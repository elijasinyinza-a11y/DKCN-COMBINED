import type { Metadata } from "next";
import { Container } from "@dkcn/ui";
import { getEpisodes, getNewsStories, mediaProgrammes } from "@dkcn/content";
import { PageHeader } from "@/components/PageHeader";
import { SectionHead } from "@/components/SectionHead";
import { ProgrammeTiles } from "@/components/ProgrammeTiles";
import { EpisodeCard } from "@/components/cms/EpisodeCard";
import { EmptyState } from "@/components/cms/EmptyState";
import { WeeklyKey } from "@/components/home/WeeklyKey";

export const metadata: Metadata = {
  title: "Watch",
  description: "Watch DKCN-TV live programmes, Moments of Wisdom, on-demand teaching and DKCN News.",
};

export default async function WatchPage() {
  const [latest, wisdom, teaching, media, news] = await Promise.all([
    getEpisodes({ limit: 6 }),
    getEpisodes({ programme: "moments-of-wisdom", limit: 500 }),
    getEpisodes({ programme: "teaching", limit: 500 }),
    Promise.all(mediaProgrammes.map((p) => getEpisodes({ programme: p, limit: 500 }))).then((l) => l.flat()),
    getNewsStories({ limit: 500 }),
  ]);
  return (
    <>
      <PageHeader eyebrow="DKCN-TV" title="Watch" intro="Watch DKCN-TV live programmes, Moments of Wisdom, on-demand teaching and DKCN News." />

      <section aria-labelledby="programmes" className="py-14 sm:py-16">
        <Container>
          <SectionHead id="programmes" label="Programmes" title="Choose a programme." />
          <ProgrammeTiles counts={{ wisdom: wisdom.length, teaching: teaching.length, media: media.length, news: news.length }} withNews />
        </Container>
      </section>

      <section aria-labelledby="recent" className="border-t border-line bg-white py-16 sm:py-20">
        <Container>
          <SectionHead id="recent" label="Latest" title="Recently added." link={{ href: "/watch/on-demand", text: "All teachings" }} />
          {latest.length ? (
            <div className="grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
              {latest.map((e) => (
                <EpisodeCard key={e._id} episode={e} showProgramme />
              ))}
            </div>
          ) : (
            <EmptyState>New episodes will appear here.</EmptyState>
          )}
        </Container>
      </section>

      <WeeklyKey />
    </>
  );
}
