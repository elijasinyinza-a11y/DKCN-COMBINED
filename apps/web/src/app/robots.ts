import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  const base = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/studio", "/account", "/auth", "/api", "/partner/login", "/admin", "/city-builders/join", "/city-builders/members", "/city-builders/thank-you"] },
    sitemap: `${base}/sitemap.xml`,
  };
}
