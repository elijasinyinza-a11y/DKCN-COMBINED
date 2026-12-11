import type { Book } from "./types";

/**
 * Bookstore sections (owner, 10 Dec 2026): Divine Keys for Spiritual Exploits
 * is a series; Wealth and Business and Kingdom Living are categories; every
 * other book is General.
 * A book's section comes from its "Bookstore section" field in the Studio
 * (stored as `series`), or from being linked to a DKSE volume.
 */
export type BookSectionKey = "dkse" | "wealth" | "kingdom" | "general";

export type BookSection = {
  key: BookSectionKey;
  kind: "series" | "category";
  title: string;
  slug: string;
  href: string;
  intro: string;
};

export const bookSections: BookSection[] = [
  {
    key: "dkse",
    kind: "series",
    title: "Divine Keys for Spiritual Exploits",
    slug: "divine-keys-for-spiritual-exploits",
    href: "/bookstore/series/divine-keys-for-spiritual-exploits",
    intro: "The numbered series of volumes. Once a volume’s chapters are added, its introduction and chapter 1 are free to read online and library subscribers can read it all.",
  },
  {
    key: "wealth",
    kind: "category",
    title: "Wealth and Business",
    slug: "wealth-and-business",
    href: "/bookstore/category/wealth-and-business",
    intro: "Books on wealth, work and business.",
  },
  {
    key: "kingdom",
    kind: "category",
    title: "Kingdom Living",
    slug: "kingdom-living",
    href: "/bookstore/category/kingdom-living",
    intro: "Books on living the Kingdom life.",
  },
  {
    key: "general",
    kind: "category",
    title: "General",
    slug: "general",
    href: "/bookstore/category/general",
    intro: "More books from Divine Keys Publishing.",
  },
];

/** Values offered in the Studio's "Bookstore section" field. */
export const bookSectionOptions = ["Divine Keys for Spiritual Exploits", "Wealth and Business", "Kingdom Living", "General"] as const;

/** Which section a book belongs to. Older values such as "Wealth and Business Series" still map correctly. */
export function bookSectionKey(book: Pick<Book, "series" | "volume">): BookSectionKey {
  const s = (book.series ?? "").toLowerCase();
  if (book.volume || s.startsWith("divine keys for spiritual exploits")) return "dkse";
  if (s.startsWith("wealth and business")) return "wealth";
  // "Prophetic Series" was Truth Untold's series in the old app.
  if (s.startsWith("kingdom living") || s.startsWith("prophetic")) return "kingdom";
  return "general";
}

export const bookSection = (book: Pick<Book, "series" | "volume">): BookSection =>
  bookSections.find((s) => s.key === bookSectionKey(book)) ?? bookSections[bookSections.length - 1];

export const findBookSection = (kind: BookSection["kind"], slug: string) => bookSections.find((s) => s.kind === kind && s.slug === slug) ?? null;

/** Books in one section, in display order: DKSE by volume number, others by title. */
export function booksInSection(books: Book[], key: BookSectionKey): Book[] {
  const list = books.filter((b) => bookSectionKey(b) === key);
  return key === "dkse"
    ? list.sort((a, b) => (a.volume?.number ?? 999) - (b.volume?.number ?? 999) || a.title.localeCompare(b.title))
    : list.sort((a, b) => a.title.localeCompare(b.title));
}
