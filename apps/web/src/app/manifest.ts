import type { MetadataRoute } from "next";
import { site } from "@dkcn/content";

/** Lets visitors install the site as an app (Add to Home Screen). */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: site.name,
    short_name: site.shortName,
    description: site.mission,
    start_url: "/",
    scope: "/",
    display: "standalone",
    background_color: "#14110D",
    theme_color: "#14110D",
    categories: ["books", "education", "lifestyle"],
    icons: [
      { src: "/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/icon-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
    shortcuts: [
      { name: "Daily keys", url: "/read", icons: [{ src: "/icon-192.png", sizes: "192x192" }] },
      { name: "Watch", url: "/watch", icons: [{ src: "/icon-192.png", sizes: "192x192" }] },
    ],
  };
}
