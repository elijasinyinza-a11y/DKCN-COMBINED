import Link from "next/link";
import { formatDate, newsSectionLabel, youtubeId, type NewsStory } from "@dkcn/content";
import { NewsImage } from "./NewsImage";
import { PlayBadge } from "./PlayBadge";

/** A news story in a list: picture, section, place and date, headline, summary. Stories with a video show a play mark. */
export function NewsCard({ story, lead = false }: { story: NewsStory; lead?: boolean }) {
  const video = Boolean(youtubeId(story.videoUrl));
  return (
    <Link
      href={`/watch/news/${story.slug}`}
      className={`flex flex-col gap-3 rounded-2xl border border-line bg-white p-6 text-text hover:text-text hover:border-gold-soft ${lead ? "sm:p-8" : ""}`}
    >
      <span className="relative block">
        <NewsImage story={story} width={lead ? 1200 : 640} priority={lead} />
        {video && <PlayBadge />}
      </span>
      <span className="flex flex-wrap items-center gap-2 text-xs text-subtle">
        <span className="font-semibold uppercase tracking-[0.15em] text-gold-deep">{newsSectionLabel(story.section)}</span>
        <span>
          {story.place ? `${story.place} · ` : ""}
          {formatDate(story.date)}
        </span>
        {video && <span className="rounded-full bg-ink px-2 py-0.5 font-semibold text-cream">Video</span>}
        {story.kind === "perspective" && <span className="rounded-full border border-line px-2 py-0.5">Opinion</span>}
        {story.candidate && <span className="rounded-full bg-gold-soft/30 px-2 py-0.5 font-semibold text-gold-deep">Candidate · not on the live site</span>}
      </span>
      <span className={`font-display font-bold leading-tight ${lead ? "text-3xl sm:text-4xl" : "text-2xl"}`}>{story.title}</span>
      <span className="text-[15px] leading-relaxed text-muted">{story.summary}</span>
    </Link>
  );
}
