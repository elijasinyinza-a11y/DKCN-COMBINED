import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Workspace packages ship TypeScript source; let Next compile them.
  transpilePackages: ["@dkcn/ui", "@dkcn/content"],
  // Removed pages: send old links to the DKSE home, which shows today's key.
  async redirects() {
    return [
      { source: "/read/today", destination: "/read", permanent: true },
      { source: "/read/keys", destination: "/read", permanent: true },
      { source: "/prayer", destination: "/contact", permanent: true },
      { source: "/missions/:area(evangelism|scholarships|kingdom-financing)", destination: "/missions", permanent: true },
      { source: "/watch/music-videos/:path*", destination: "/media/music/:path*", permanent: true },
      { source: "/watch/worship/:path*", destination: "/media/live-worship/:path*", permanent: true },
    ];
  },
  // The service worker must never be served stale.
  async headers() {
    return [{ source: "/sw.js", headers: [{ key: "Cache-Control", value: "no-cache, no-store, must-revalidate" }] }];
  },
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "cdn.sanity.io" },
      { protocol: "https", hostname: "i.ytimg.com" },
      { protocol: "https", hostname: "images.unsplash.com" },
    ],
  },
};

export default nextConfig;
