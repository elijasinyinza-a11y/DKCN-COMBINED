import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";

/**
 * Download links for a buyer's ebook: signed, for one reader and one book,
 * valid for 24 hours. A forwarded link soon stops working, and every download
 * still counts against the buyer's limit and carries their name.
 */
const LINK_HOURS = 24;
const secret = () => process.env.EBOOK_LINK_SECRET || process.env.SUPABASE_SECRET_KEY || "";

export const isDownloadConfigured = () => secret().length >= 16;

type Payload = { u: string; b: string; e: number };

const sign = (data: string) => createHmac("sha256", secret()).update(data).digest("base64url");

export function createDownloadToken(userId: string, bookSlug: string, now = Date.now()): string {
  const data = Buffer.from(JSON.stringify({ u: userId, b: bookSlug, e: now + LINK_HOURS * 3600_000 } satisfies Payload)).toString("base64url");
  return `${data}.${sign(data)}`;
}

/** The reader and book a token is for, or null if it is forged or expired. */
export function readDownloadToken(token: string, now = Date.now()): { userId: string; bookSlug: string } | null {
  if (!isDownloadConfigured()) return null;
  const [data, sig] = token.split(".");
  if (!data || !sig) return null;
  const expected = Buffer.from(sign(data));
  const given = Buffer.from(sig);
  if (expected.length !== given.length || !timingSafeEqual(expected, given)) return null;
  try {
    const p = JSON.parse(Buffer.from(data, "base64url").toString()) as Payload;
    if (typeof p.u !== "string" || typeof p.b !== "string" || typeof p.e !== "number" || p.e < now) return null;
    if (!/^[a-z0-9-]{1,200}$/.test(p.b)) return null;
    return { userId: p.u, bookSlug: p.b };
  } catch {
    return null;
  }
}
