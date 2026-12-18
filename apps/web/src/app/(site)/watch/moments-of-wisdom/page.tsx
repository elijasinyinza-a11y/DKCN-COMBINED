import type { Metadata } from "next";
import Link from "next/link";
import { Container, Eyebrow } from "@dkcn/ui";
import { episodeHref, formatDate, getEpisodes } from "@dkcn/content";
import { PageHeader } from "@/components/PageHeader";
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
      <Container className="py-14">
        {latest ? (
          <Link href={episodeHref(latest)} className="grid items-center gap-8 text-text hover:text-text lg:grid-cols-[3fr_2fr]">
            <Media image={latest.thumbnail} videoUrl={latest.videoUrl} ratio="video" width={1000} dark label="" priority />
            <div className="flex flex-col gap-3">
              <Eyebrow>Latest episode · {formatDate(latest.date)}</Eyebrow>
              <h2 className="font-display text-4xl font-semibold leading-tight">{latest.title}</h2>
              {latest.summary && <p className="leading-relaxed text-muted">{latest.summary}</p>}
              <span className="font-semibold text-gold-deep">Watch now →</span>
            </div>
          </Link>
        ) : (
          <EmptyState>The first episode will appear here.</EmptyState>
        )}
      </Container>
      {rest.length > 0 && (
        <Container className="pb-20">
          <h2 className="mb-6 font-display text-3xl font-semibold">All episodes.</h2>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {rest.map((e) => (
              <EpisodeCard key={e._id} episode={e} />
            ))}
          </div>
        </Container>
      )}
    </>
  );
}
