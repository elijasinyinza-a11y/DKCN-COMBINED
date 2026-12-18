import type { MetadataRoute } from "next";
import { bookChapterHref, bookSections, chapterHref, getLibraryBook, getLibraryBooks, libraryBookHref, getPastKeys, getVolume, getVolumes, keyHref, getArticles, getNewsStories, getBooks, getEpisodes, getMissionAreas, episodeHref, legalLinks, mainNav, utilityLinks } from "@dkcn/content";

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
  const paths = new Set<string>(["/"]);
  for (const g of mainNav) {
    paths.add(g.href);
    g.children.forEach((c) => paths.add(c.href));
  }
  utilityLinks.forEach((l) => paths.add(l.href));
  legalLinks.forEach((l) => paths.add(l.href));
  const [areas, episodes, books, articles, news] = await Promise.all([getMissionAreas(), getEpisodes({ limit: 500 }), getBooks(), getArticles(500), getNewsStories({ limit: 500 })]);
  areas.forEach((m) => paths.add(`/missions/${m.slug}`));
  episodes.filter((e) => !e._id.startsWith("p-")).forEach((e) => paths.add(episodeHref(e)));
  books.filter((b) => !b._id.startsWith("p-")).forEach((b) => paths.add(`/bookstore/${b.slug}`));
  bookSections.forEach((s) => paths.add(s.href));
  articles.forEach((a) => paths.add(`/read/articles/${a.slug}`));
  news.filter((n) => !n.candidate).forEach((n) => paths.add(`/watch/news/${n.slug}`));
  paths.add("/watch/news/standards");
  paths.add("/watch/news/send-a-story");
  const [volumes, { keys }] = await Promise.all([getVolumes(), getPastKeys(1, 1000)]);
  keys.forEach((k) => paths.add(keyHref(k.date)));
  for (const v of volumes.filter((x) => !x._id.startsWith("p-"))) {
    paths.add(`/read/volumes/${v.slug}`);
    const full = await getVolume(v.slug);
    full?.chapters.forEach((c) => paths.add(chapterHref(v.slug, c.slug)));
  }
  for (const b of await getLibraryBooks()) {
    paths.add(libraryBookHref(b));
    const full = await getLibraryBook(b.slug);
    full?.chapters.forEach((c) => paths.add(bookChapterHref(b.slug, c.slug)));
  }
  paths.delete("/partner/login");
  paths.delete("/read/keys/today");
  paths.delete("/city-builders/join");
  paths.delete("/city-builders/members");
  return [...paths].map((p) => ({ url: `${base}${p}` }));
}
