/**
 * The online library beyond the DKSE series: books from the Bookstore whose
 * chapters have been added (bookChapter documents), read at
 * /read/books/<book>/<chapter>.
 *
 * Access is the same as for DKSE volumes: the featured book is free to read in
 * full; any other book is free for its introduction and chapter 1 (previewRule
 * in dkse.ts) and library subscribers read the rest. Locked chapters' text
 * is never sent to the browser.
 */
import { sanityFetch, type SanityImage } from "./sanity";
import type { Book, RichText } from "./types";
import { previewAccess, previewAllowance, withPreviewCap, previewRule, volumeHref, type ChapterKind, readableBook } from "./reading";

export const libraryBookHref = (b: { slug: string }) => `/read/books/${b.slug}`;
export const bookChapterHref = (bookSlug: string, chapterSlug: string) => `/read/books/${bookSlug}/${chapterSlug}`;

/**
 * Key used for a book in reading progress (Supabase `reading_progress.volume_slug`
 * and `chapters_read.volume_slug`), so a book can never clash with a DKSE
 * volume of the same web address.
 */
export const BOOK_PROGRESS_PREFIX = "book:";
export const bookProgressKey = (slug: string) => `${BOOK_PROGRESS_PREFIX}${slug}`;

/** Where "Continue reading" should go for a saved progress row. */
export function progressChapterHref(volumeSlug: string, chapterSlug: string): string {
  return volumeSlug.startsWith(BOOK_PROGRESS_PREFIX)
    ? bookChapterHref(volumeSlug.slice(BOOK_PROGRESS_PREFIX.length), chapterSlug)
    : `/read/volumes/${volumeSlug}/${chapterSlug}`;
}

/**
 * Where to read a Bookstore book online: its DKSE volume or its library page,
 * once it has chapters. Null while nothing is online.
 */
export function bookReadHref(book: Pick<Book, "slug" | "volume" | "libraryChapterCount">): string | null {
  if (book.volume) return book.volume.chapterCount > 0 ? volumeHref(book.volume) : null;
  return (book.libraryChapterCount ?? 0) > 0 ? libraryBookHref(book) : null;
}

/** The book that is free to read in full (the featured book), with where to read it. */
export type FreeBook = { _id: string; title: string; href: string; volumeNumber?: number | null };

type FreeBookRow = { _id: string; title: string; slug: string; volume?: { number: number; slug: string } | null };

/** GROQ: the featured book and, if it is a DKSE volume, that volume. */
export const freeBookQuery = `*[_type == "book" && featured == true && ${readableBook()}] | order(_updatedAt desc)[0]{
  _id, title, "slug": slug.current,
  "volume": *[_type == "dkseVolume" && book._ref == ^._id] | order(number asc)[0]{number, "slug": slug.current}
}`;

export function toFreeBook(row: FreeBookRow | null | undefined): FreeBook | null {
  if (!row?.slug) return null;
  return {
    _id: row._id,
    title: row.title,
    href: row.volume ? volumeHref(row.volume) : libraryBookHref(row),
    volumeNumber: row.volume?.number ?? null,
  };
}

export type LibraryBookRef = { _id: string; title: string; slug: string };

export type LibraryBook = LibraryBookRef & {
  subtitle?: string;
  author?: string;
  edition?: string;
  cover?: SanityImage;
  description?: string;
  buyUrl?: string;
  priceZmw?: number;
  ebookPriceZmw?: number;
  chapterCount: number;
  /** The featured book: free to read in full. */
  freeInFull: boolean;
  /** Set when this book is a DKSE volume: it is read under /read/volumes instead. */
  volumeSlug?: string | null;
};

export type BookChapterSummary = { _id: string; number: number; kind?: ChapterKind; title: string; slug: string; part?: string | null; scripture?: string; summary?: string; /** Length of its text, for the 15% preview cap. */ chars?: number | null };

type ChapterLink = { number: number; kind?: ChapterKind; title: string; slug: string; part?: string | null };

export type BookChapter = BookChapterSummary & {
  /** True when this chapter is beyond the free preview. Its body is never fetched. */
  locked: boolean;
  /** Locked, but its free opening is in `body` (the 15% preview cap cuts it). */
  partial?: boolean;
  body?: RichText;
  book: LibraryBookRef & { buyUrl?: string; ebookPriceZmw?: number | null };
  /** The free preview parts of this book (introduction and chapter 1), in order. Empty when the whole book is free. */
  freeParts: ChapterLink[];
  prev?: ChapterLink | null;
  next?: ChapterLink | null;
  freeBook?: FreeBook | null;
};

const bookRef = `_id, title, "slug": slug.current`;
const chapterLink = `number, "kind": coalesce(kind, "chapter"), title, "slug": slug.current, part`;
const chapterOpen = `(coalesce(book->featured, false) || ${previewRule(`*[_type == "bookChapter" && book._ref == ^.book._ref]`)})`;
const notDkse = `count(*[_type == "dkseVolume" && book._ref == ^._id]) == 0`;
const libraryBookFields = `${bookRef}, subtitle, author, edition, cover, description, buyUrl, priceZmw, ebookPriceZmw,
  "freeInFull": coalesce(featured, false),
  "chapterCount": count(*[_type == "bookChapter" && book._ref == ^._id]),
  "volumeSlug": *[_type == "dkseVolume" && book._ref == ^._id] | order(number asc)[0].slug.current`;

/** Books outside the DKSE series that have chapters online, by title. */
export function getLibraryBooks(): Promise<LibraryBook[]> {
  return sanityFetch(
    `*[_type == "book" && ${readableBook()} && ${notDkse} && count(*[_type == "bookChapter" && book._ref == ^._id]) > 0] | order(title asc){${libraryBookFields}}`,
    {},
    [],
  );
}

export function getLibraryBook(slug: string): Promise<(LibraryBook & { chapters: BookChapterSummary[] }) | null> {
  return sanityFetch(
    `*[_type == "book" && slug.current == $slug && ${readableBook()}][0]{
      ${libraryBookFields},
      "chapters": *[_type == "bookChapter" && book._ref == ^._id] | order(number asc){ _id, ${chapterLink}, scripture, summary, "chars": length(pt::text(body)) }
    }`,
    { slug },
    null,
  );
}

export async function getBookChapter(bookSlug: string, chapterSlug: string): Promise<BookChapter | null> {
  const row = await sanityFetch<(Omit<BookChapter, "freeBook"> & { sizes?: (ChapterLink & { chars?: number | null })[]; freeInFull?: boolean; freeBook?: FreeBookRow | null }) | null>(
    `*[_type == "bookChapter" && slug.current == $chapter && book->slug.current == $book && ${readableBook("book->")}][0]{
      _id, ${chapterLink}, scripture, summary,
      "locked": !${chapterOpen},
      "body": select(${chapterOpen} => body),
      "book": book->{${bookRef}, buyUrl, ebookPriceZmw},
      "freeInFull": coalesce(book->featured, false),
      "sizes": *[_type == "bookChapter" && book._ref == ^.book._ref]{${chapterLink}, "chars": length(pt::text(body))},
      "prev": *[_type == "bookChapter" && book._ref == ^.book._ref && number < ^.number] | order(number desc)[0]{${chapterLink}},
      "next": *[_type == "bookChapter" && book._ref == ^.book._ref && number > ^.number] | order(number asc)[0]{${chapterLink}},
      "freeBook": ${freeBookQuery}
    }`,
    { book: bookSlug, chapter: chapterSlug },
    null,
  );
  return row ? { ...withPreviewCap(row), freeBook: toFreeBook(row.freeBook) } : null;
}

/** Whether a chapter in a book's list can be read without a subscription. */
export const isBookChapterFree = (book: Pick<LibraryBook, "freeInFull">, chapter: { number: number }, chapters: { number: number; kind?: ChapterKind | null; chars?: number | null }[]) =>
  !!book.freeInFull || previewAccess(previewAllowance(chapters), chapter.number) !== "none";

/** For chapter lists: "full", "part" (the 15% cap stops inside it) or "none". */
export const isBookChapterAccess = (book: Pick<LibraryBook, "freeInFull">, chapter: { number: number }, chapters: { number: number; kind?: ChapterKind | null; chars?: number | null }[]) =>
  book.freeInFull ? ("full" as const) : previewAccess(previewAllowance(chapters), chapter.number);

/**
 * A book chapter's full text, whatever its access. Server-only: the web app
 * calls it only after checking the reader's subscription (lib/reading).
 */
export function getBookChapterBody(bookSlug: string, chapterSlug: string): Promise<RichText | null> {
  return sanityFetch(
    `*[_type == "bookChapter" && slug.current == $chapter && book->slug.current == $book && ${readableBook("book->")}][0].body`,
    { book: bookSlug, chapter: chapterSlug },
    null,
  );
}
