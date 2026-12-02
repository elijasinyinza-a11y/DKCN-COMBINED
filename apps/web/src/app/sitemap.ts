import type { MetadataRoute } from "next";
import { legalLinks, mainNav, missionAreas, utilityLinks } from "@dkcn/content";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
  const paths = new Set<string>(["/"]);
  for (const g of mainNav) {
    paths.add(g.href);
    g.children.forEach((c) => paths.add(c.href));
  }
  utilityLinks.forEach((l) => paths.add(l.href));
  legalLinks.forEach((l) => paths.add(l.href));
  missionAreas.forEach((m) => paths.add(`/missions/${m.slug}`));
  paths.delete("/partner/login");
  return [...paths].map((p) => ({ url: `${base}${p}` }));
}
