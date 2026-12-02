import type { Metadata } from "next";
import { ComingSoon, PageHeader } from "@/components/PageHeader";

export const metadata: Metadata = { title: "Moments of Wisdom" };

export default async function EpisodePage({ params }: { params: Promise<{ episode: string }> }) {
  const { episode } = await params;
  return (
    <>
      <PageHeader eyebrow="Moments of Wisdom" title="[Episode title]" />
      <ComingSoon sprint="Sprint 2">
        Episode <code>{episode}</code> will show its video, notes and links to related keys and books.
      </ComingSoon>
    </>
  );
}
