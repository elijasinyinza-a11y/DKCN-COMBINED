import Link from "next/link";
import { episodeHref, formatDate, programmeLabels, type Episode } from "@dkcn/content";
import { Media } from "./Media";

export function EpisodeCard({ episode, showProgramme = false }: { episode: Episode; showProgramme?: boolean }) {
  return (
    <Link href={episodeHref(episode)} className="flex flex-col gap-3 text-text hover:text-text">
      <Media image={episode.thumbnail} videoUrl={episode.videoUrl} ratio="video" width={640} dark label="" />
      <span className="text-xs text-subtle">
        {showProgramme && <>{programmeLabels[episode.programme]} · </>}
        {formatDate(episode.date)}
      </span>
      <span className="font-display text-2xl font-bold leading-tight">{episode.title}</span>
      {episode.artist && <span className="-mt-2 text-[15px] text-muted">{episode.artist}</span>}
    </Link>
  );
}
