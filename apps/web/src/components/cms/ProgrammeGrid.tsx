import type { ReactNode } from "react";
import { Container } from "@dkcn/ui";
import { getEpisodes, type Programme } from "@dkcn/content";
import { EpisodeCard } from "./EpisodeCard";
import { EmptyState } from "./EmptyState";

/** All videos in one programme, newest first. */
export async function ProgrammeGrid({ programme, empty, children }: { programme: Programme; empty: string; children?: ReactNode }) {
  const episodes = await getEpisodes({ programme, limit: 120 });
  return (
    <Container className="flex flex-col gap-10 py-14">
      {children}
      {episodes.length ? (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {episodes.map((e) => (
            <EpisodeCard key={e._id} episode={e} />
          ))}
        </div>
      ) : (
        <EmptyState>{empty}</EmptyState>
      )}
    </Container>
  );
}
