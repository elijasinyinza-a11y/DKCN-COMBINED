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


/**
 * Whether a book is on the site (Studio: "On the site"). "shown" = as normal;
 * "comingSoon" = listed in the Bookstore with a "Coming soon" label, but not
 * readable or for sale; "hidden" = nowhere on the site. Unset = shown.
 * `p` is the path to the book in GROQ, e.g. "book->" from a volume.
 */
export type BookVisibility = "shown" | "comingSoon" | "hidden";
export const listedBook = (p = "") => `coalesce(${p}visibility, "shown") != "hidden"`;
export const readableBook = (p = "") => `coalesce(${p}visibility, "shown") == "shown"`;

/**
 * The free preview is capped at this share of the book's text (owner, 12 Dec 2026):
 * a book whose introduction and chapter 1 are shorter keeps them free in full;
 * a longer one stops at the last heading before the cap (or the last paragraph,
 * when no heading is near), and subscribers read on from there.
 */
export const FREE_PREVIEW_SHARE = 0.15;

/** A part of a book with the length of its text (GROQ `length(pt::text(body))`). */
export type PartSize = { number: number; chars?: number | null };

/**
 * How much of each free-preview part is free: Infinity = all of it, a number =
 * that many characters (the part is cut), 0 = none (the part is locked).
 * Parts outside the preview are not in the map. Front matter stays free in full.
 */
export function previewAllowance(parts: (PartSize & { kind?: ChapterKind | null })[]): Map<number, number> {
  const sorted = [...parts].sort((a, b) => a.number - b.number);
  const total = sorted.reduce((n, p) => n + (p.chars ?? 0), 0);
  const out = new Map<number, number>();
  let left = total * FREE_PREVIEW_SHARE;
  for (const p of sorted) {
    if (!isPreviewPart(p, sorted[0]?.number)) continue;
    const chars = p.chars ?? 0;
    if (total === 0 || p.kind === "front" || chars <= left) out.set(p.number, Infinity);
    else out.set(p.number, Math.max(0, Math.floor(left)));
    left -= chars;
  }
  return out;
}

/** Free access to one part: "full", "part" (cut) or "none" (locked). */
export function previewAccess(allowance: Map<number, number>, number: number): "full" | "part" | "none" {
  const a = allowance.get(number);
  if (a === undefined || a === 0) return "none";
  return a === Infinity ? "full" : "part";
}

type PtBlock = { _type?: string; style?: string; children?: { text?: string }[] };

/**
 * The free opening of a part: the blocks before the last heading that starts
 * within `allowed` characters. If that would keep less than half of the
 * allowance, it cuts at the last paragraph instead. Always keeps one block.
 */
export function cutBody<T extends PtBlock>(body: T[], allowed: number): T[] {
  let pos = 0;
  let heading = 0;
  let block = 0;
  for (let i = 0; i < body.length; i++) {
    if (pos > allowed) break;
    if (i > 0) {
      block = i;
      if (/^h[2-4]$/.test(body[i].style ?? "") && pos >= allowed / 2) heading = i;
    }
    pos += (body[i].children ?? []).reduce((n, c) => n + (c.text?.length ?? 0), 0) + 2;
  }
  if (pos <= allowed) return body;
  return body.slice(0, Math.max(1, heading || block));
}

type Sized = PartSize & { kind?: ChapterKind | null; title: string; slug: string; part?: string | null };

/**
 * Applies the 15% cap to a chapter fetched with its book's part sizes. A cut
 * part keeps its free opening as `body` and is `locked` with `partial` set, so
 * the reader shows the opening and subscribers load the rest. The free parts
 * list holds the parts with any free text.
 */
export function withPreviewCap<R extends { number: number; locked: boolean; body?: PtBlock[] | null; sizes?: Sized[] | null; freeInFull?: boolean | null }>(row: R) {
  const { sizes, freeInFull, ...rest } = row;
  // Placeholder content (no Sanity) has no sizes: leave it as it is.
  if (!sizes) return { ...rest, freeParts: ((rest as { freeParts?: Omit<Sized, "chars">[] }).freeParts ?? []) as Omit<Sized, "chars">[], partial: false };
  if (freeInFull) return { ...rest, freeParts: [] as Omit<Sized, "chars">[], partial: false };
  const parts = sizes ?? [];
  const allow = previewAllowance(parts);
  const freeParts = parts
    .filter((p) => previewAccess(allow, p.number) !== "none")
    .sort((a, b) => a.number - b.number)
    .map(({ chars: _chars, ...link }) => link);
  const access = previewAccess(allow, row.number);
  if (rest.locked || access === "full") return { ...rest, freeParts, partial: false };
  if (access === "none") return { ...rest, locked: true, body: undefined, freeParts, partial: false };
  return { ...rest, locked: true, body: cutBody(rest.body ?? [], allow.get(row.number) ?? 0), freeParts, partial: true };
}
