import Link from "next/link";
import { episodeHref, formatDate, type Episode } from "@dkcn/content";
import { Media } from "./Media";
import { PlayBadge } from "./PlayBadge";

/** A DKCN News bulletin in the Videos list, styled like a news card. */
export function BulletinCard({ episode }: { episode: Episode }) {
  return (
    <Link
      href={episodeHref(episode)}
      className="flex flex-col gap-3 rounded-2xl border border-line bg-white p-6 text-text hover:text-text hover:border-gold-soft"
    >
      <span className="relative block">
        <Media image={episode.thumbnail} videoUrl={episode.videoUrl} ratio="video" width={640} dark label="DKCN News" />
        <PlayBadge />
      </span>
      <span className="flex flex-wrap items-center gap-2 text-xs text-subtle">
        <span className="font-semibold uppercase tracking-[0.15em] text-gold-deep">Bulletin</span>
        <span>{formatDate(episode.date)}</span>
      </span>
      <span className="font-display text-2xl font-bold leading-tight">{episode.title}</span>
      {episode.summary && <span className="text-[15px] leading-relaxed text-muted">{episode.summary}</span>}
    </Link>
  );
}
