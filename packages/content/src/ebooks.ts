import { sanityFetch, type SanityImage } from "./sanity";
import type { ChapterKind } from "./reading";
import type { Book, RichText } from "./types";

/**
 * Ebooks sold on the site (owner, 11 Dec 2026). A book is for sale when it has
 * an ebook price and its chapters are online: the EPUB is built from the same
 * chapters as the online reader. Buying it also opens it online for good.
 */

/** Chapters online for a book: its DKSE volume's, or its own (other books). */
export const onlineChapterCount = (book: Pick<Book, "volume" | "libraryChapterCount">) =>
  book.volume ? book.volume.chapterCount : (book.libraryChapterCount ?? 0);

export const isEbookForSale = (book: Pick<Book, "ebookPriceZmw" | "volume" | "libraryChapterCount"> & { visibility?: string }) =>
  (book.visibility ?? "shown") === "shown" && (book.ebookPriceZmw ?? 0) > 0 && onlineChapterCount(book) > 0;

/** Where to buy a book's ebook (the Bookstore page's ebook section). */
export const ebookHref = (book: { slug: string }) => `/bookstore/${book.slug}#ebook`;

const ebookBookFields = `_id, title, "slug": slug.current, subtitle, author, edition, description, cover, ebookPriceZmw, "visibility": coalesce(visibility, "shown"),
  "volume": *[_type == "dkseVolume" && book._ref == ^._id] | order(number asc)[0]{_id, number, "slug": slug.current, "chapterCount": count(*[_type == "dkseChapter" && volume._ref == ^._id])},
  "libraryChapterCount": count(*[_type == "bookChapter" && book._ref == ^._id])`;

export type EbookBook = {
  _id: string;
  title: string;
  slug: string;
  subtitle?: string;
  author?: string;
  edition?: string;
  description?: string;
  cover?: SanityImage;
  ebookPriceZmw?: number;
  /** Buyers keep their downloads whatever this is; new sales need "shown". */
  visibility?: string;
  volume?: { _id: string; number: number; slug: string; chapterCount: number } | null;
  libraryChapterCount?: number;
};

export type EbookChapter = { number: number; kind: ChapterKind; title: string; slug: string; part?: string | null; scripture?: string; body?: RichText };

/** A book's sale details (no chapter text). */
export function getEbookBook(slug: string): Promise<EbookBook | null> {
  return sanityFetch(`*[_type == "book" && slug.current == $slug][0]{${ebookBookFields}}`, { slug }, null);
}

/**
 * The whole book with every chapter's full text, for building a buyer's EPUB.
 * Server-only: called after checking the buyer owns the book.
 */
export async function getEbookSource(slug: string): Promise<(EbookBook & { chapters: EbookChapter[] }) | null> {
  const book = await getEbookBook(slug);
  if (!book) return null;
  const fields = `number, "kind": coalesce(kind, "chapter"), title, "slug": slug.current, part, scripture, body`;
  const chapters = book.volume
    ? await sanityFetch<EbookChapter[]>(`*[_type == "dkseChapter" && volume._ref == $id] | order(number asc){${fields}}`, { id: book.volume._id }, [])
    : await sanityFetch<EbookChapter[]>(`*[_type == "bookChapter" && book._ref == $id] | order(number asc){${fields}}`, { id: book._id }, []);
  return { ...book, chapters };
}

/** The Bookstore book a DKSE volume belongs to (purchases are recorded per book). */
export function getVolumeBookSlug(volumeSlug: string): Promise<string | null> {
  return sanityFetch(`*[_type == "dkseVolume" && slug.current == $slug][0].book->slug.current`, { slug: volumeSlug }, null);
}

export type OnlineBook = { title: string; slug: string; volumeNumber?: number | null };

/**
 * Every Bookstore book with chapters online (its DKSE volume's or its own), by
 * title: the books the team can give as an ebook by hand.
 */
export function getOnlineBooks(): Promise<OnlineBook[]> {
  return sanityFetch(
    `*[_type == "book" && defined(slug.current) && (
      count(*[_type == "bookChapter" && book._ref == ^._id]) > 0 ||
      count(*[_type == "dkseChapter" && volume->book._ref == ^._id]) > 0
    )] | order(title asc){ title, "slug": slug.current, "volumeNumber": *[_type == "dkseVolume" && book._ref == ^._id][0].number }`,
    {},
    [],
  );
}
