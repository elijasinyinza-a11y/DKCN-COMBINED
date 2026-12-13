import { createClient, type SanityClient } from "@sanity/client";
import { createImageUrlBuilder } from "@sanity/image-url";

export const sanityConfig = {
  projectId: process.env.NEXT_PUBLIC_SANITY_PROJECT_ID ?? "",
  dataset: process.env.NEXT_PUBLIC_SANITY_DATASET ?? "production",
  apiVersion: "2025-10-01",
} as const;

/** False until the Sanity environment variables are set; the site then shows placeholders. */
export const isSanityConfigured = /^[a-z0-9-]+$/.test(sanityConfig.projectId);

let client: SanityClient | null = null;

function getClient(): SanityClient | null {
  if (!isSanityConfigured) return null;
  // With a read token (server only) the dataset can be made private in
  // sanity.io/manage, so members-only content (Circle opportunities, lessons,
  // subscriber chapters) can't be read through the public API.
  const token = typeof window === "undefined" ? process.env.SANITY_API_READ_TOKEN || undefined : undefined;
  client ??= createClient({ ...sanityConfig, useCdn: true, perspective: "published", token });
  return client;
}

/**
 * Run a GROQ query. Returns `fallback` when Sanity is not configured,
 * when the query returns nothing, or when the request fails.
 */
export async function sanityFetch<T>(query: string, params: Record<string, unknown>, fallback: T): Promise<T> {
  const c = getClient();
  if (!c) return fallback;
  try {
    const result = await c.fetch<T | null>(query, params);
    return result ?? fallback;
  } catch (error) {
    console.error("[sanity] query failed:", error);
    return fallback;
  }
}

export type SanityImage = {
  _type?: "image";
  asset?: { _ref: string; _type?: "reference" };
  alt?: string;
  hotspot?: { x: number; y: number; height: number; width: number };
  crop?: { top: number; bottom: number; left: number; right: number };
};

/** Build a CDN URL for a Sanity image at the given width. */
export function imageUrl(image: SanityImage | null | undefined, width: number, height?: number): string | null {
  if (!image?.asset?._ref || !isSanityConfigured) return null;
  let b = createImageUrlBuilder(sanityConfig).image(image).width(width).auto("format").fit("crop");
  if (height) b = b.height(height);
  return b.url();
}
