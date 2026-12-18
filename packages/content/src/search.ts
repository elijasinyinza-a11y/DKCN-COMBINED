import { sanityFetch, isSanityConfigured } from "./sanity";
import { listedBook, readableBook } from "./reading";
import { chapterLabel, chapterHref, keyHref, keySummary, todayInZambia, type DailyKeySummary } from "./dkse";
import { bookChapterHref } from "./library";
import { episodeHref, formatDate } from "./video";
import { getNewsStories, newsSectionLabel } from "./news";
import { mainNav, utilityLinks } from "./site";
import { programmeLabels, type Programme } from "./types";
import { placeholderBooks, placeholderEpisodes } from "./placeholders";
import type { ChapterKind } from "./reading";

/** The groups search results are shown in, in this order. */
export const searchKinds = [
  { value: "watch", label: "Watch" },
  { value: "keys", label: "Daily keys" },
  { value: "books", label: "Books" },
  { value: "chapters", label: "Chapters" },
  { value: "articles", label: "Articles" },
  { value: "news", label: "News" },
  { value: "missions", label: "Missions" },
  { value: "pages", label: "Pages" },
] as const;

export type SearchKind = (typeof searchKinds)[number]["value"];

export type SearchResult = {
  kind: SearchKind;
  /** Short line above the title, e.g. "Moments of Wisdom · 17 December 2026". */
  label: string;
  title: string;
  href: string;
  text?: string;
  date?: string;
};

type Entry = SearchResult & { titleKey: string; haystack: string };

type ChapterRow = { _id: string; number: number; kind?: ChapterKind; title: string; slug: string; scripture?: string; summary?: string };

type IndexRows = {
  episodes: { _id: string; title: string; slug: string; programme: Programme; date: string; summary?: string; artist?: string }[];
  keys: DailyKeySummary[];
  books: { _id: string; title: string; slug: string; subtitle?: string; series?: string; author?: string; description?: string }[];
  volumes: { _id: string; number: number; title: string; slug: string; subtitle?: string; description?: string }[];
  chapters: (ChapterRow & { volume: { number: number; title: string; slug: string } })[];
  bookChapters: (ChapterRow & { book: { title: string; slug: string } })[];
  articles: { _id: string; title: string; slug: string; date: string; excerpt?: string }[];
  areas: { _id: string; title: string; slug: string; summary?: string }[];
  stories: { _id: string; title: string; slug: string; date: string; excerpt?: string; area?: { title: string } | null }[];
};

const chapterFields = `_id, number, "kind": coalesce(kind, "chapter"), title, "slug": slug.current, scripture, summary`;

// Only what the site already lists publicly is searched: no chapter text (most
// chapters are for subscribers), no future daily keys, no hidden books.
const indexQuery = `{
  "episodes": *[_type == "episode" && defined(slug.current)]{_id, title, "slug": slug.current, programme, date, summary, artist},
  "keys": *[_type == "dailyKey" && date <= $today]{${keySummary}},
  "books": *[_type == "book" && defined(slug.current) && ${listedBook()}]{_id, title, "slug": slug.current, subtitle, series, author, description},
  "volumes": *[_type == "dkseVolume" && ${readableBook("book->")}]{_id, number, title, "slug": slug.current, subtitle, description},
  "chapters": *[_type == "dkseChapter" && defined(slug.current) && ${readableBook("volume->book->")}]{${chapterFields}, "volume": volume->{number, title, "slug": slug.current}},
  "bookChapters": *[_type == "bookChapter" && defined(slug.current) && ${readableBook("book->")} && count(*[_type == "dkseVolume" && book._ref == ^.book._ref]) == 0]{${chapterFields}, "book": book->{title, "slug": slug.current}},
  "articles": *[_type == "article" && defined(slug.current)]{_id, title, "slug": slug.current, date, excerpt},
  "areas": *[_type == "missionArea" && defined(slug.current)]{_id, title, "slug": slug.current, summary},
  "stories": *[_type == "missionStory" && defined(slug.current)]{_id, title, "slug": slug.current, date, excerpt, "area": area->{title}}
}`;

const empty: IndexRows = { episodes: [], keys: [], books: [], volumes: [], chapters: [], bookChapters: [], articles: [], areas: [], stories: [] };

/** Lower case, no accents, straight quotes: so "Zambia’s" matches "zambias" and "Elijah" matches "elijah". */
export function normalise(s: string): string {
  return s
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[‘’`']/g, "")
    .replace(/[“”]/g, '"')
    .toLowerCase()
    .replace(/[^a-z0-9"]+/g, " ")
    .trim();
}

const clip = (s: string | undefined, n = 180) => {
  if (!s) return undefined;
  const t = s.replace(/\s+/g, " ").trim();
  return t.length > n ? `${t.slice(0, n).replace(/\s+\S*$/, "")}…` : t;
};

function entry(r: SearchResult, extra: (string | undefined | null)[] = []): Entry {
  return { ...r, titleKey: normalise(r.title), haystack: normalise([r.title, r.label, r.text, ...extra].filter(Boolean).join(" ")) };
}

async function buildIndex(): Promise<Entry[]> {
  const live = isSanityConfigured;
  const rows = await sanityFetch<IndexRows>(indexQuery, { today: todayInZambia() }, empty);
  // Without the CMS (local work) the placeholders stand in, so the page can be tried out.
  const episodes = live ? rows.episodes : placeholderEpisodes;
  const books = live ? rows.books : placeholderBooks;
  const news = (await getNewsStories({ limit: 1000 })).filter((n) => !n.candidate);

  const out: Entry[] = [];

  for (const e of episodes) {
    const programme = programmeLabels[e.programme] ?? "Watch";
    const media = e.programme === "music-videos" || e.programme === "worship";
    out.push(entry({ kind: "watch", label: `${media ? `Divine Keys Media · ${programme}` : programme} · ${formatDate(e.date)}`, title: e.title, href: episodeHref(e), text: clip(e.summary), date: e.date }, [e.artist]));
  }
  for (const k of rows.keys) {
    out.push(entry({ kind: "keys", label: `Daily key · ${formatDate(k.date)}`, title: k.title, href: keyHref(k.date), text: clip(k.key), date: k.date }, [k.scripture]));
  }
  for (const b of books) {
    out.push(entry({ kind: "books", label: ["Bookstore", b.author].filter(Boolean).join(" · "), title: b.title, href: `/bookstore/${b.slug}`, text: clip(b.subtitle ?? b.description) }, [b.series, b.description]));
  }
  for (const v of rows.volumes) {
    out.push(entry({ kind: "books", label: `DKSE · Volume ${v.number}`, title: v.title, href: `/read/volumes/${v.slug}`, text: clip(v.subtitle ?? v.description) }, [v.description]));
  }
  for (const c of rows.chapters) {
    if (!c.volume?.slug) continue;
    out.push(entry({ kind: "chapters", label: `DKSE Volume ${c.volume.number} · ${chapterLabel(c)}`, title: c.title, href: chapterHref(c.volume.slug, c.slug), text: clip(c.summary) }, [c.volume.title, c.scripture]));
  }
  for (const c of rows.bookChapters) {
    if (!c.book?.slug) continue;
    out.push(entry({ kind: "chapters", label: `${c.book.title} · ${chapterLabel(c)}`, title: c.title, href: bookChapterHref(c.book.slug, c.slug), text: clip(c.summary) }, [c.scripture]));
  }
  for (const a of rows.articles) {
    out.push(entry({ kind: "articles", label: `Article · ${formatDate(a.date)}`, title: a.title, href: `/read/articles/${a.slug}`, text: clip(a.excerpt), date: a.date }));
  }
  for (const n of news) {
    out.push(entry({ kind: "news", label: `DKCN News · ${newsSectionLabel(n.section)} · ${formatDate(n.date)}`, title: n.title, href: `/watch/news/${n.slug}`, text: clip(n.summary), date: n.date }, [n.place, n.byline]));
  }
  for (const m of rows.areas) {
    out.push(entry({ kind: "missions", label: "Missions", title: m.title, href: `/missions/${m.slug}`, text: clip(m.summary) }));
  }
  for (const s of rows.stories) {
    out.push(entry({ kind: "missions", label: ["Mission story", s.area?.title, formatDate(s.date)].filter(Boolean).join(" · "), title: s.title, href: `/missions/stories/${s.slug}`, text: clip(s.excerpt), date: s.date }));
  }

  const pages = new Map<string, string>();
  for (const g of mainNav) {
    pages.set(g.href, g.label);
    for (const c of g.children) if (!pages.has(c.href)) pages.set(c.href, c.label);
  }
  for (const l of utilityLinks) if (!pages.has(l.href)) pages.set(l.href, l.label);
  for (const [href, title] of [
    ["/partner/where-your-gift-goes", "Where Your Gift Goes"],
    ["/watch/news/standards", "Our news standards"],
    ["/watch/news/send-a-story", "Send a story"],
    ["/subscribe", "Library Subscription"],
    ["/privacy", "Privacy Policy"],
    ["/terms", "Terms"],
  ] as const) {
    if (!pages.has(href)) pages.set(href, title);
  }
  for (const [href, title] of pages) {
    if (href === "/partner/login" || href === "/account/sign-in") continue;
    out.push(entry({ kind: "pages", label: "Page", title, href }));
  }

  return out;
}

let cached: { at: number; entries: Promise<Entry[]> } | null = null;
const TEN_MINUTES = 10 * 60 * 1000;

/** The index is built once and kept for ten minutes, so each search is one lookup in memory. */
function getIndex(): Promise<Entry[]> {
  if (!cached || Date.now() - cached.at > TEN_MINUTES) {
    const entries = buildIndex().catch((error) => {
      console.error("[search] index failed:", error);
      cached = null;
      return [] as Entry[];
    });
    cached = { at: Date.now(), entries };
  }
  return cached.entries;
}

/**
 * Every result whose title, label or summary contains all the words searched for.
 * Title matches rank first, then newer items.
 */
export async function searchSite(query: string): Promise<SearchResult[]> {
  const q = normalise(query).replace(/"/g, " ").trim();
  if (!q) return [];
  const terms = [...new Set(q.split(/\s+/))].slice(0, 8);
  const entries = await getIndex();
  const scored: { r: Entry; score: number }[] = [];
  for (const r of entries) {
    if (!terms.every((t) => r.haystack.includes(t))) continue;
    let score = 0;
    if (r.titleKey === q) score += 40;
    else if (r.titleKey.startsWith(q)) score += 25;
    else if (r.titleKey.includes(q)) score += 15;
    for (const t of terms) {
      if (new RegExp(`(^| )${t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}`).test(r.titleKey)) score += 4;
      else if (r.titleKey.includes(t)) score += 2;
    }
    scored.push({ r, score });
  }
  scored.sort((a, b) => b.score - a.score || (b.r.date ?? "").localeCompare(a.r.date ?? "") || a.r.title.localeCompare(b.r.title));
  return scored.map(({ r: { titleKey: _t, haystack: _h, ...rest } }) => rest);
}
