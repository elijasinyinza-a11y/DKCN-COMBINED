/**
 * Divine Keys for Spiritual Exploits (DKSE): volumes, chapters and daily keys.
 * Keys dated after today (Zambia time) are never returned, so they can be
 * scheduled in advance without appearing early.
 */
import { sanityFetch, type SanityImage } from "./sanity";
import type { RichText } from "./types";
import { freeBookQuery, toFreeBook, type FreeBook } from "./library";
import { previewAccess, previewAllowance, withPreviewCap, previewRule, volumeHref, type ChapterKind, readableBook, listedBook } from "./reading";

export const DKSE_TIME_ZONE = "Africa/Lusaka";

/** Today's date in Zambia as YYYY-MM-DD. */
export function todayInZambia(now: Date = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: DKSE_TIME_ZONE, year: "numeric", month: "2-digit", day: "2-digit" }).format(now);
}

export const isIsoDate = (s: string) => /^\d{4}-\d{2}-\d{2}$/.test(s) && !Number.isNaN(Date.parse(s));

export type VolumeRef = { _id: string; number: number; title: string; slug: string };


/** "Chapter 3", "Introduction" or "Conclusion"; front matter by its title ("Preface"). */
export function chapterLabel(c: { number: number; kind?: ChapterKind | null; title?: string }): string {
  if (c.kind === "front") return c.title ?? "Preface";
  if (c.kind === "introduction") return "Introduction";
  if (c.kind === "conclusion") return "Conclusion";
  return `Chapter ${c.number}`;
}

type ChapterLink = { number: number; kind?: ChapterKind; title: string; slug: string; part?: string | null };

export type DailyKey = {
  _id: string;
  date: string;
  title: string;
  key: string;
  scripture?: string;
  scriptureText?: string;
  body?: RichText;
  declaration?: string;
  chapter?: ChapterLink & { volume: VolumeRef };
  /** The book a library quote comes from (Bookstore listing). */
  source?: { title: string; slug: string; author?: string } | null;
};

export type DailyKeySummary = Pick<DailyKey, "_id" | "date" | "title" | "key" | "scripture">;

export type DkseVolume = VolumeRef & {
  subtitle?: string;
  period?: string;
  cover?: SanityImage;
  description?: string;
  chapterCount?: number;
  bookSlug?: string;
  /** The book's ebook price, when it is sold on the site. */
  ebookPriceZmw?: number | null;
  /** Free to read in full: the volume's book is the featured book. Otherwise the introduction and chapter 1 are free. */
  freeInFull?: boolean;
};

export type DkseChapterSummary = { _id: string; number: number; kind?: ChapterKind; title: string; slug: string; part?: string | null; scripture?: string; summary?: string; /** Length of its text, for the 15% preview cap. */ chars?: number | null };

export type DkseChapter = DkseChapterSummary & {
  /** True when this chapter is beyond the free preview. Its body is never fetched. */
  locked: boolean;
  /** Locked, but its free opening is in `body` (the 15% preview cap cuts it). */
  partial?: boolean;
  body?: RichText;
  book?: { _id: string; title: string; slug: string; buyUrl?: string; ebookPriceZmw?: number | null } | null;
  /** The free preview parts of this volume (introduction and chapter 1), in order. Empty when the whole book is free. */
  freeParts: ChapterLink[];
  /** The book that is free to read in full (the featured book), if any. */
  freeBook?: FreeBook | null;
  volume: VolumeRef;
  prev?: ChapterLink | null;
  next?: ChapterLink | null;
};

/** Where a key's own page lives. */
export const keyHref = (date: string) => `/read/keys/${date}`;
export const chapterHref = (volumeSlug: string, chapterSlug: string) => `/read/volumes/${volumeSlug}/${chapterSlug}`;

// ---------- Placeholders (until Sanity is connected) ----------

const placeholderVolume: DkseVolume = {
  _id: "p-vol-1",
  number: 1,
  title: "[Volume title]",
  slug: "volume-1",
  period: "[Edition]",
  description: "[Volume description]",
  chapterCount: 3,
  freeInFull: true,
};

const placeholderChapters: DkseChapterSummary[] = [1, 2, 3].map((n) => ({
  _id: `p-ch-${n}`,
  number: n,
  title: `[Chapter ${n} title]`,
  slug: `chapter-${n}`,
  scripture: "[Scripture reference]",
}));

function placeholderKey(date: string): DailyKey {
  return {
    _id: "p-key",
    date,
    title: "[Title of today's key]",
    key: "[Today's key — a short statement from Divine Keys for Spiritual Exploits.]",
    scripture: "[Scripture reference]",
    scriptureText: "[Scripture text]",
    declaration: "[Prayer or declaration]",
  };
}

// ---------- Queries ----------

/**
 * Reading access: the featured book's volume is free in full; every other
 * volume is free for its introduction and chapter 1 (previewRule). Locked
 * chapters' text is never sent to the browser.
 */
const freeInFull = `coalesce(book->featured, false)`;
const volumeSiblings = `*[_type == "dkseChapter" && volume._ref == ^.volume._ref]`;
const chapterOpen = `(coalesce(volume->book->featured, false) || ${previewRule(volumeSiblings)})`;

const volumeRef = `_id, number, title, "slug": slug.current`;
const chapterLink = `number, "kind": coalesce(kind, "chapter"), title, "slug": slug.current, part`;
// A key that points to a library quote uses the quote's text unless its own
// fields are filled in, so corrections to a quote show on every day it's used.
export const keySummary = `_id, date,
  "title": coalesce(title, "Wisdom Quote " + string(quote->number)),
  "key": coalesce(key, quote->quote),
  "scripture": coalesce(scripture, quote->scripture)`;
const keyFull = `${keySummary}, scriptureText, "body": coalesce(body, quote->interpretation), declaration,
  "source": select(${listedBook("quote->book->")} => quote->book->{title, "slug": slug.current, author}),
  "chapter": select(${readableBook("chapter->volume->book->")} => chapter->{${chapterLink}, "volume": volume->{${volumeRef}}})`;

/** The key for today, or the most recent earlier one if none is scheduled today. */
export async function getTodaysKey(): Promise<DailyKey | null> {
  const today = todayInZambia();
  return sanityFetch(
    `*[_type == "dailyKey" && date <= $today] | order(date desc)[0]{${keyFull}}`,
    { today },
    placeholderKey(today),
  );
}

export async function getKeyByDate(date: string): Promise<DailyKey | null> {
  const today = todayInZambia();
  if (!isIsoDate(date) || date > today) return null;
  return sanityFetch(
    `*[_type == "dailyKey" && date == $date][0]{${keyFull}}`,
    { date },
    date === today ? placeholderKey(today) : null,
  );
}

export async function getAdjacentKeys(date: string): Promise<{ prev: DailyKeySummary | null; next: DailyKeySummary | null }> {
  const today = todayInZambia();
  return sanityFetch(
    `{
      "prev": *[_type == "dailyKey" && date < $date] | order(date desc)[0]{${keySummary}},
      "next": *[_type == "dailyKey" && date > $date && date <= $today] | order(date asc)[0]{${keySummary}}
    }`,
    { date, today },
    { prev: null, next: null },
  );
}

/** Published keys, newest first. */
export async function getPastKeys(page = 1, perPage = 30): Promise<{ keys: DailyKeySummary[]; total: number }> {
  const today = todayInZambia();
  const start = Math.max(0, (page - 1) * perPage);
  return sanityFetch(
    `{
      "keys": *[_type == "dailyKey" && date <= $today] | order(date desc)[$start...$end]{${keySummary}},
      "total": count(*[_type == "dailyKey" && date <= $today])
    }`,
    { today, start, end: start + perPage },
    { keys: [], total: 0 },
  );
}

export function getVolumes(): Promise<DkseVolume[]> {
  return sanityFetch(
    `*[_type == "dkseVolume" && ${readableBook("book->")}] | order(number asc){
      ${volumeRef}, subtitle, period, cover, description, "bookSlug": book->slug.current, "ebookPriceZmw": book->ebookPriceZmw, "freeInFull": ${freeInFull},
      "chapterCount": count(*[_type == "dkseChapter" && references(^._id)])
    }`,
    {},
    [placeholderVolume],
  );
}

export function getVolume(slug: string): Promise<(DkseVolume & { chapters: DkseChapterSummary[] }) | null> {
  return sanityFetch(
    `*[_type == "dkseVolume" && slug.current == $slug && ${readableBook("book->")}][0]{
      ${volumeRef}, subtitle, period, cover, description, "bookSlug": book->slug.current, "ebookPriceZmw": book->ebookPriceZmw, "freeInFull": ${freeInFull},
      "chapters": *[_type == "dkseChapter" && references(^._id)] | order(number asc){
        _id, ${chapterLink}, scripture, summary, "chars": length(pt::text(body))
      }
    }`,
    { slug },
    slug === placeholderVolume.slug ? { ...placeholderVolume, chapters: placeholderChapters } : null,
  );
}

export async function getChapter(volumeSlug: string, chapterSlug: string): Promise<DkseChapter | null> {
  const ph = volumeSlug === placeholderVolume.slug ? placeholderChapters.find((c) => c.slug === chapterSlug) : undefined;
  const fallback: Omit<DkseChapter, "freeBook"> | null = ph
    ? {
        ...ph,
        locked: false,
        freeParts: [],
        volume: placeholderVolume,
        prev: placeholderChapters.find((c) => c.number === ph.number - 1) ?? null,
        next: placeholderChapters.find((c) => c.number === ph.number + 1) ?? null,
      }
    : null;
  const row = await sanityFetch<(Omit<DkseChapter, "freeBook"> & { sizes?: (ChapterLink & { chars?: number | null })[]; freeInFull?: boolean; freeBook?: Parameters<typeof toFreeBook>[0] }) | null>(
    `*[_type == "dkseChapter" && slug.current == $chapter && volume->slug.current == $volume && ${readableBook("volume->book->")}][0]{
      _id, ${chapterLink}, scripture, summary,
      "locked": !${chapterOpen},
      "body": select(${chapterOpen} => body),
      "volume": volume->{${volumeRef}},
      "book": volume->book->{_id, title, "slug": slug.current, buyUrl, ebookPriceZmw},
      "freeInFull": coalesce(volume->book->featured, false),
      "sizes": *[_type == "dkseChapter" && volume._ref == ^.volume._ref]{${chapterLink}, "chars": length(pt::text(body))},
      "freeBook": ${freeBookQuery},
      "prev": *[_type == "dkseChapter" && volume._ref == ^.volume._ref && number < ^.number] | order(number desc)[0]{${chapterLink}},
      "next": *[_type == "dkseChapter" && volume._ref == ^.volume._ref && number > ^.number] | order(number asc)[0]{${chapterLink}}
    }`,
    { volume: volumeSlug, chapter: chapterSlug },
    fallback,
  );
  return row ? { ...withPreviewCap(row), freeBook: toFreeBook(row.freeBook) } : null;
}

/** Whether a chapter in a volume's list can be read without a subscription. */
export const isChapterFree = (volume: Pick<DkseVolume, "freeInFull">, chapter: { number: number }, chapters: { number: number; kind?: ChapterKind | null; chars?: number | null }[]) =>
  !!volume.freeInFull || previewAccess(previewAllowance(chapters), chapter.number) !== "none";

/** For chapter lists: "full", "part" (the 15% cap stops inside it) or "none". */
export const isChapterAccess = (volume: Pick<DkseVolume, "freeInFull">, chapter: { number: number }, chapters: { number: number; kind?: ChapterKind | null; chars?: number | null }[]) =>
  volume.freeInFull ? ("full" as const) : previewAccess(previewAllowance(chapters), chapter.number);

/**
 * A chapter's full text, whatever its access. Server-only: the web app calls
 * it only after checking the reader's subscription (lib/reading).
 */
export function getChapterBody(volumeSlug: string, chapterSlug: string): Promise<RichText | null> {
  return sanityFetch(
    `*[_type == "dkseChapter" && slug.current == $chapter && volume->slug.current == $volume && ${readableBook("volume->book->")}][0].body`,
    { volume: volumeSlug, chapter: chapterSlug },
    null,
  );
}
