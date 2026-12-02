import type { Metadata } from "next";
import { Container } from "@dkcn/ui";
import { getEpisodes } from "@dkcn/content";
import { PageHeader } from "@/components/PageHeader";
import { EpisodeCard } from "@/components/cms/EpisodeCard";
import { EmptyState } from "@/components/cms/EmptyState";

export const metadata: Metadata = {
  title: "On Demand",
  description: "Teaching and programmes to watch whenever suits you.",
};

export default async function OnDemandPage() {
  const episodes = await getEpisodes({ limit: 100 });
  return (
    <>
      <PageHeader eyebrow="Watch" title="On Demand" intro="Teaching and programmes to watch whenever suits you." />
      <Container className="py-14">
        {episodes.length ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {episodes.map((e) => (
              <EpisodeCard key={e._id} episode={e} showProgramme />
            ))}
          </div>
        ) : (
          <EmptyState>Programmes will appear here.</EmptyState>
        )}
      </Container>
    </>
  );
}
