import type { MetadataRoute } from "next";
import { getArticles, getBooks, getEpisodes, getMissionAreas, episodeHref, legalLinks, mainNav, utilityLinks } from "@dkcn/content";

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
  const [areas, episodes, books, articles] = await Promise.all([getMissionAreas(), getEpisodes({ limit: 500 }), getBooks(), getArticles(500)]);
  areas.forEach((m) => paths.add(`/missions/${m.slug}`));
  episodes.filter((e) => !e._id.startsWith("p-")).forEach((e) => paths.add(episodeHref(e)));
  books.filter((b) => !b._id.startsWith("p-")).forEach((b) => paths.add(`/bookstore/${b.slug}`));
  articles.forEach((a) => paths.add(`/read/articles/${a.slug}`));
  paths.delete("/partner/login");
  return [...paths].map((p) => ({ url: `${base}${p}` }));
}
