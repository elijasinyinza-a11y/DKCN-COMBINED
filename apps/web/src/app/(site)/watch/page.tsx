import type { Metadata } from "next";
import Link from "next/link";
import { Container, Eyebrow } from "@dkcn/ui";
import { getEpisodes } from "@dkcn/content";
import { PageHeader } from "@/components/PageHeader";
import { EpisodeCard } from "@/components/cms/EpisodeCard";
import { EmptyState } from "@/components/cms/EmptyState";

export const metadata: Metadata = {
  title: "Watch",
  description: "DKCN-TV live programmes, Moments of Wisdom, on-demand teaching, DKCN News, music videos and worship services.",
};

const sections = [
  { title: "Moments of Wisdom", text: "Our weekly teaching programme.", href: "/watch/moments-of-wisdom" },
  { title: "DKCN-TV Live", text: "Live programmes on the broadcast schedule.", href: "/watch/live" },
  { title: "On Demand", text: "Teaching to watch whenever suits you.", href: "/watch/on-demand" },
  { title: "DKCN News", text: "News from a Kingdom perspective.", href: "/watch/news" },
  { title: "Music Videos", text: "Produced by Divine Keys Media.", href: "/watch/music-videos" },
  { title: "Worship Services", text: "From our worship centres. Free to watch.", href: "/watch/worship" },
];

export default async function WatchPage() {
  const latest = await getEpisodes({ limit: 6 });
  return (
    <>
      <PageHeader eyebrow="Watch" title="Watch" intro="DKCN-TV live programmes, Moments of Wisdom, on-demand teaching, DKCN News, music videos and worship services." />
      <Container className="grid gap-5 py-14 sm:grid-cols-2 lg:grid-cols-3">
        {sections.map((s) => (
          <Link key={s.href} href={s.href} className="flex flex-col gap-2 rounded-2xl border border-line bg-white p-6 text-text hover:border-gold-soft hover:text-text">
            <span className="font-display text-2xl font-bold">{s.title}</span>
            <span className="text-[15px] text-muted">{s.text}</span>
          </Link>
        ))}
      </Container>
      <Container className="pb-20">
        <Eyebrow>Latest</Eyebrow>
        <h2 className="mb-6 mt-2 font-display text-4xl font-semibold">Recently added</h2>
        {latest.length ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {latest.map((e) => (
              <EpisodeCard key={e._id} episode={e} showProgramme />
            ))}
          </div>
        ) : (
          <EmptyState>New episodes will appear here.</EmptyState>
        )}
      </Container>
    </>
  );
}
