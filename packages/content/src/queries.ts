import { sanityFetch } from "./sanity";
import type {
  Article,
  Book,
  CmsPage,
  Episode,
  MissionArea,
  MissionStory,
  Programme,
  SiteSettings,
  Testimony,
} from "./types";
import {
  placeholderBooks,
  placeholderEpisodes,
  placeholderMissionAreas,
} from "./placeholders";

const episodeFields = `_id, title, "slug": slug.current, programme, date, videoUrl, summary, thumbnail, artist`;
const bookFields = `_id, title, "slug": slug.current, subtitle, series, author, edition, pullQuote, cover, description, formats, priceZmw, ebookPriceZmw, buyUrl, featured, "volume": *[_type == "dkseVolume" && book._ref == ^._id] | order(number asc)[0]{number, "slug": slug.current, "chapterCount": count(*[_type == "dkseChapter" && volume._ref == ^._id])}, "libraryChapterCount": count(*[_type == "bookChapter" && book._ref == ^._id])`;
const areaFields = `_id, title, "slug": slug.current, summary, image`;
const storyFields = `_id, title, "slug": slug.current, date, excerpt, image, "area": area->{title, "slug": slug.current}`;
const articleFields = `_id, title, "slug": slug.current, date, excerpt, image`;

// ---------- Watch ----------

/** `exclude` leaves out programmes, e.g. Divine Keys Media's from On Demand. */
export function getEpisodes(opts: { programme?: Programme; exclude?: Programme[]; limit?: number } = {}): Promise<Episode[]> {
  const { programme, exclude = [], limit = 50 } = opts;
  const filter = `${programme ? "&& programme == $programme" : ""} ${exclude.length ? "&& !(programme in $exclude)" : ""}`;
  const fallback = placeholderEpisodes.filter((e) => (!programme || e.programme === programme) && !exclude.includes(e.programme)).slice(0, limit);
  return sanityFetch(
    `*[_type == "episode" ${filter}] | order(date desc)[0...$limit]{${episodeFields}}`,
    { programme: programme ?? null, exclude, limit },
    fallback,
  );
}

export function getEpisode(slug: string): Promise<Episode | null> {
  return sanityFetch(
    `*[_type == "episode" && slug.current == $slug][0]{${episodeFields}, body}`,
    { slug },
    placeholderEpisodes.find((e) => e.slug === slug) ?? null,
  );
}

// ---------- Bookstore ----------

export function getBooks(): Promise<Book[]> {
  return sanityFetch(
    `*[_type == "book"] | order(featured desc, publishedAt desc, title asc){${bookFields}}`,
    {},
    placeholderBooks,
  );
}

export function getFeaturedBook(): Promise<Book | null> {
  return sanityFetch(
    `*[_type == "book"] | order(featured desc, publishedAt desc)[0]{${bookFields}}`,
    {},
    placeholderBooks[0] ?? null,
  );
}

export function getBook(slug: string): Promise<Book | null> {
  return sanityFetch(
    `*[_type == "book" && slug.current == $slug][0]{${bookFields}, body}`,
    { slug },
    placeholderBooks.find((b) => b.slug === slug) ?? null,
  );
}

// ---------- Missions ----------

export function getMissionAreas(): Promise<MissionArea[]> {
  return sanityFetch(
    `*[_type == "missionArea"] | order(order asc, title asc){${areaFields}}`,
    {},
    placeholderMissionAreas,
  );
}

export function getMissionArea(slug: string): Promise<(MissionArea & { stories: MissionStory[] }) | null> {
  const fallback = placeholderMissionAreas.find((a) => a.slug === slug);
  return sanityFetch(
    `*[_type == "missionArea" && slug.current == $slug][0]{
      ${areaFields}, body,
      "stories": *[_type == "missionStory" && references(^._id)] | order(date desc){${storyFields}}
    }`,
    { slug },
    fallback ? { ...fallback, stories: [] } : null,
  );
}

export function getMissionStories(limit = 12): Promise<MissionStory[]> {
  return sanityFetch(`*[_type == "missionStory"] | order(date desc)[0...$limit]{${storyFields}}`, { limit }, []);
}

export function getMissionStory(slug: string): Promise<MissionStory | null> {
  return sanityFetch(`*[_type == "missionStory" && slug.current == $slug][0]{${storyFields}, body}`, { slug }, null);
}

// ---------- Read ----------

export function getArticles(limit = 50): Promise<Article[]> {
  return sanityFetch(`*[_type == "article"] | order(date desc)[0...$limit]{${articleFields}}`, { limit }, []);
}

export function getArticle(slug: string): Promise<Article | null> {
  return sanityFetch(`*[_type == "article" && slug.current == $slug][0]{${articleFields}, body}`, { slug }, null);
}

// ---------- Community and pages ----------

export function getTestimonies(): Promise<Testimony[]> {
  return sanityFetch(
    `*[_type == "testimony" && approved == true] | order(date desc){_id, name, location, text, date}`,
    {},
    [],
  );
}

/** A simple page edited in the CMS (statement of faith, privacy, terms…). */
export function getPage(slug: string): Promise<CmsPage | null> {
  return sanityFetch(`*[_type == "page" && slug.current == $slug][0]{title, intro, body}`, { slug }, null);
}

export function getSiteSettings(): Promise<SiteSettings> {
  return sanityFetch(`*[_id == "siteSettings"][0]{nextBroadcast, liveStreamUrl, heroImage, givingAmounts, socials, whatsappNumber, subscriptionPrices}`, {}, {});
}
