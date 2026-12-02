/** Extract a YouTube video ID from the common URL shapes. */
export function youtubeId(url?: string): string | null {
  if (!url) return null;
  const m = url.match(/(?:youtube\.com\/(?:watch\?(?:.*&)?v=|embed\/|live\/|shorts\/)|youtu\.be\/)([\w-]{11})/);
  return m?.[1] ?? null;
}

/** Where an episode's page lives on the site. */
export function episodeHref(e: { programme: string; slug: string }): string {
  return e.programme === "moments-of-wisdom" ? `/watch/moments-of-wisdom/${e.slug}` : `/watch/on-demand/${e.slug}`;
}

/** Format an ISO date (YYYY-MM-DD) for display; passes placeholders through. */
export function formatDate(date?: string): string {
  if (!date) return "";
  const d = new Date(date);
  if (Number.isNaN(d.getTime())) return date;
  return d.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "Africa/Lusaka" });
}
