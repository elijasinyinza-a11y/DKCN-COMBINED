/** Extract a YouTube video ID from the common URL shapes. */
export function youtubeId(url?: string): string | null {
  if (!url) return null;
  const m = url.match(/(?:youtube\.com\/(?:watch\?(?:.*&)?v=|embed\/|live\/|shorts\/)|youtu\.be\/)([\w-]{11})/);
  return m?.[1] ?? null;
}

/** Where an episode's page lives on the site. */
export function episodeHref(e: { programme: string; slug: string }): string {
  if (e.programme === "moments-of-wisdom") return `/watch/moments-of-wisdom/${e.slug}`;
  if (e.programme === "music-videos") return `/watch/music-videos/${e.slug}`;
  if (e.programme === "worship") return `/watch/worship/${e.slug}`;
  return `/watch/on-demand/${e.slug}`;
}

/** Format an ISO date (YYYY-MM-DD) for display; passes placeholders through. */
export function formatDate(date?: string, opts: { weekday?: boolean } = {}): string {
  if (!date) return "";
  // Date-only strings are calendar days: format them at noon UTC so no time zone shifts the day.
  const d = new Date(/^\d{4}-\d{2}-\d{2}$/.test(date) ? `${date}T12:00:00Z` : date);
  if (Number.isNaN(d.getTime())) return date;
  return d.toLocaleDateString("en-GB", {
    ...(opts.weekday ? { weekday: "long" as const } : {}),
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
}
