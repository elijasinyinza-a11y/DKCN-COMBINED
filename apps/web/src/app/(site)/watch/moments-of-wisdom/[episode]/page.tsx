import type { Metadata } from "next";
import { EpisodeDetail, episodeMetadata } from "@/components/cms/EpisodeDetail";

type Props = { params: Promise<{ episode: string }> };

/** Pages are rendered on first visit, then cached and refreshed by revalidation. */
export function generateStaticParams() {
  return [];
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return episodeMetadata((await params).episode, "Moments of Wisdom");
}

export default async function Page({ params }: Props) {
  const { episode } = await params;
  return <EpisodeDetail slug={episode} backHref="/watch/moments-of-wisdom" backLabel="All Moments of Wisdom episodes" />;
}
