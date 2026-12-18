import type { Metadata } from "next";
import Link from "next/link";
import { Container, Eyebrow } from "@dkcn/ui";
import { episodeHref, formatDate, getEpisodes } from "@dkcn/content";
import { PageHeader } from "@/components/PageHeader";
import { SectionHead } from "@/components/SectionHead";
import { WeeklyKey } from "@/components/home/WeeklyKey";
import { EpisodeCard } from "@/components/cms/EpisodeCard";
import { EmptyState } from "@/components/cms/EmptyState";
import { Media } from "@/components/cms/Media";

export const metadata: Metadata = {
  title: "Moments of Wisdom",
  description: "Our weekly teaching programme on DKCN-TV.",
};

export default async function MomentsOfWisdomPage() {
  const [latest, ...rest] = await getEpisodes({ programme: "moments-of-wisdom", limit: 60 });
  return (
    <>
      <PageHeader eyebrow="Weekly on DKCN-TV" title="Moments of Wisdom" intro="Our weekly teaching programme." />
      <section aria-labelledby="latest" className="py-16 sm:py-20">
        <Container>
          <SectionHead id="latest" label="This week" title="Latest episode" />
          {latest ? (
            <Link href={episodeHref(latest)} className="grid items-center gap-8 text-text hover:text-text lg:grid-cols-[3fr_2fr]">
              <Media image={latest.thumbnail} videoUrl={latest.videoUrl} ratio="video" width={1000} dark label="" priority />
              <div className="flex flex-col gap-3">
                <Eyebrow>{formatDate(latest.date)}</Eyebrow>
                <h3 className="font-display text-4xl font-semibold leading-tight">{latest.title}</h3>
                {latest.summary && <p className="leading-relaxed text-muted">{latest.summary}</p>}
                <span className="font-semibold text-gold-deep">Watch now →</span>
              </div>
            </Link>
          ) : (
            <EmptyState>The first episode will appear here.</EmptyState>
          )}
        </Container>
      </section>
      {rest.length > 0 && (
        <section aria-labelledby="all-episodes" className="border-t border-line bg-white py-16 sm:py-20">
          <Container>
            <SectionHead id="all-episodes" label="Moments of Wisdom" title="All episodes" />
            <div className="grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
              {rest.map((e) => (
                <EpisodeCard key={e._id} episode={e} />
              ))}
            </div>
          </Container>
        </section>
      )}
      <WeeklyKey />
    </>
  );
}
