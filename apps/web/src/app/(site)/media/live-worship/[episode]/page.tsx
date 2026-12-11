import type { Metadata } from "next";
import { getEpisode } from "@dkcn/content";
import { EpisodeDetail } from "@/components/cms/EpisodeDetail";

type Props = { params: Promise<{ episode: string }> };

/** Pages are rendered on first visit, then cached and refreshed by revalidation. */
export function generateStaticParams() {
  return [];
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const e = await getEpisode((await params).episode);
  return e ? { title: `${e.title} · Live Worship`, description: e.summary } : {};
}

export default async function Page({ params }: Props) {
  const { episode } = await params;
  return <EpisodeDetail slug={episode} backHref="/media/live-worship" backLabel="All of Live Worship" />;
}
