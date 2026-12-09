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
    ];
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
