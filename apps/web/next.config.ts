import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Workspace packages ship TypeScript source; let Next compile them.
  transpilePackages: ["@dkcn/ui", "@dkcn/content"],
};

export default nextConfig;
