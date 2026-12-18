import { sanityFetch } from "./sanity";
import { bookFields, comingSoon, isComingSoon } from "./queries";
import { isEbookForSale } from "./ebooks";
import { listedBook } from "./reading";
import type { Book } from "./types";

/**
 * Book bundles (owner, 18 Dec 2026): two or more books sold together at one
 * price set in the Studio. A bundle is either a paperback set (ordered on
 * WhatsApp, like single paperbacks today) or an ebook set (bought on the site;
 * each book is then owned as if bought on its own).
 */
export type BundleFormat = "paperback" | "ebook";

export type BookBundle = {
  _id: string;
  title: string;
  slug: string;
  format: BundleFormat;
  description?: string;
  priceZmw?: number;
  books: Book[];
};

// The parentheses matter: books[]->[filter] filters each book on its own and
// returns null for every one, which dropped every bundle from the site.
const bundleFields = `_id, title, "slug": slug.current, "format": coalesce(format, "paperback"), description, priceZmw,
  "books": (books[]->)[${listedBook()}]{${bookFields}}`;

const shownBundle = `_type == "bookBundle" && coalesce(visibility, "shown") == "shown" && defined(slug.current)`;

const tidy = (b: BookBundle): BookBundle => ({ ...b, books: (b.books ?? []).filter(Boolean).map(comingSoon) });

export async function getBundles(): Promise<BookBundle[]> {
  const list = await sanityFetch<BookBundle[]>(`*[${shownBundle}] | order(coalesce(order, 999) asc, title asc){${bundleFields}}`, {}, []);
  return list.map(tidy).filter((b) => b.books.length >= 2);
}

export async function getBundle(slug: string): Promise<BookBundle | null> {
  const b = await sanityFetch<BookBundle | null>(`*[${shownBundle} && slug.current == $slug][0]{${bundleFields}}`, { slug }, null);
  return b && tidy(b).books.length >= 2 ? tidy(b) : null;
}

export const bundleHref = (b: { slug: string }) => `/bookstore/bundles/${b.slug}`;
export const bundleFormatLabel = (f: BundleFormat) => (f === "ebook" ? "Ebook set" : "Paperback set");

/** A book's own price in the bundle's format, or undefined if it isn't sold on its own in that format. */
export function bundleItemPrice(book: Book, format: BundleFormat): number | undefined {
  if (format === "paperback") return book.priceZmw ?? undefined;
  return isEbookForSale(book) ? Number(book.ebookPriceZmw) : undefined;
}

/** What the books cost bought one by one, when every book has a price in this format. */
export function bundleSeparateTotal(b: BookBundle): number | null {
  const prices = b.books.map((book) => bundleItemPrice(book, b.format));
  return prices.every((p) => p != null) ? prices.reduce((sum: number, p) => sum + Number(p), 0) : null;
}

/** How much the bundle saves against buying the books one by one (only when it really saves). */
export function bundleSaving(b: BookBundle): number | null {
  const total = bundleSeparateTotal(b);
  return total != null && b.priceZmw != null && total > b.priceZmw ? total - b.priceZmw : null;
}

/**
 * A bundle can be ordered when it has a price and every book in it can be
 * bought on its own in that format (no "Coming soon" books, ebooks online).
 * Otherwise it is listed as coming soon.
 */
export function isBundleAvailable(b: BookBundle): boolean {
  return (b.priceZmw ?? 0) > 0 && b.books.length >= 2 && b.books.every((book) => !isComingSoon(book) && bundleItemPrice(book, b.format) != null);
}

/** Bundles that include this book. */
export const bundlesWithBook = (bundles: BookBundle[], slug: string) => bundles.filter((b) => b.books.some((book) => book.slug === slug));
