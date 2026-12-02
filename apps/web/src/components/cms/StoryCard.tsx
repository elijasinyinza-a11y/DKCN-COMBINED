import Link from "next/link";
import { formatDate, type MissionStory } from "@dkcn/content";
import { Media } from "./Media";

export function StoryCard({ story }: { story: MissionStory }) {
  return (
    <Link href={`/missions/stories/${story.slug}`} className="flex flex-col gap-3 text-text hover:text-text">
      <Media image={story.image} label="" />
      <span className="text-xs text-subtle">
        {story.area?.title ? `${story.area.title} · ` : ""}
        {formatDate(story.date)}
      </span>
      <span className="font-display text-2xl font-bold leading-tight">{story.title}</span>
      {story.excerpt && <span className="text-[15px] leading-relaxed text-muted">{story.excerpt}</span>}
    </Link>
  );
}
