import Link from "next/link";

/** "4 episodes", or "Coming soon" while a programme has nothing published yet. */
const plural = (n: number, one: string, many: string) => (n === 0 ? "Coming soon" : `${n} ${n === 1 ? one : many}`);

/** A row of DKCN-TV programme tiles with episode counts, divided by thin rules (home page and Watch). */
export function ProgrammeTiles({
  counts,
  className = "",
  withNews = false,
}: {
  counts: { wisdom: number; teaching: number; media: number; news?: number };
  className?: string;
  withNews?: boolean;
}) {
  const tiles = [
    { title: "DKCN-TV Live", note: "On the broadcast schedule", href: "/watch/live" },
    { title: "Moments of Wisdom", note: plural(counts.wisdom, "episode", "episodes"), href: "/watch/moments-of-wisdom" },
    { title: "On Demand", note: plural(counts.teaching, "teaching", "teachings"), href: "/watch/on-demand" },
    ...(withNews ? [{ title: "DKCN News", note: counts.news != null ? plural(counts.news, "story", "stories") : "News from a Kingdom perspective", href: "/watch/news" }] : []),
    { title: "Divine Keys Media", note: plural(counts.media, "video", "videos"), href: "/media" },
  ];
  const cols = tiles.length === 5 ? "lg:grid-cols-5" : "lg:grid-cols-4";
  return (
    <ul className={`grid border-y border-line ${cols} ${className}`}>
      {tiles.map((t) => (
        <li key={t.href} className="border-line [&:not(:last-child)]:border-b lg:[&:not(:last-child)]:border-b-0 lg:[&:not(:last-child)]:border-r">
          <Link href={t.href} className="group flex items-center justify-between gap-4 px-1 py-6 text-text hover:text-text sm:px-5">
            <span className="flex flex-col gap-1">
              <span className={`font-display font-bold group-hover:text-gold ${tiles.length === 5 ? "text-xl" : "text-2xl"}`}>{t.title}</span>
              <span className="text-sm text-subtle">{t.note}</span>
            </span>
            <span className="text-xl text-gold" aria-hidden="true">→</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
