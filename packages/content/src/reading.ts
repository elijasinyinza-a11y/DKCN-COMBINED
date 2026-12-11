/**
 * Shared pieces of the online reader, used by DKSE volumes (dkse.ts) and the
 * other books in the library (library.ts). No imports, so neither of those
 * modules depends on the other at load time.
 */

/**
 * Introductions and conclusions are shown by name; chapters by number. "front" is
 * front matter before the introduction (preface, acknowledgements), numbered below 0
 * and shown by its own title. Like the introduction, it is always free.
 */
export type ChapterKind = "chapter" | "introduction" | "conclusion" | "front";

export const volumeHref = (v: { slug: string }) => `/read/volumes/${v.slug}`;

/**
 * The free preview of a book that isn't the featured one: the introduction
 * (order 0) and chapter 1. A book with neither still shows its first part.
 * `siblings` is a GROQ filter for the other parts of the same book.
 */
export const previewRule = (siblings: string) => `(number <= 1 || number == ${siblings} | order(number asc)[0].number)`;

/** Same rule in code, for chapter lists: `lowest` is the book's lowest order number. */
export const isPreviewPart = (c: { number: number }, lowest: number | undefined) => c.number <= 1 || c.number === lowest;

