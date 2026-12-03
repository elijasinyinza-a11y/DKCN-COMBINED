import "server-only";
import { createHash } from "node:crypto";
import { headers } from "next/headers";
import type { SupabaseClient } from "@supabase/supabase-js";

/**
 * Spam protection for public forms:
 * 1. a hidden "website" field that people never fill in (bots do);
 * 2. a per-visitor limit, using a one-way hash of the IP address (the IP itself is never stored);
 * 3. Cloudflare Turnstile, only when its keys are set.
 */

export const HONEYPOT = "website";

export function isBot(fd: FormData): boolean {
  return String(fd.get(HONEYPOT) ?? "").length > 0;
}

/** One-way hash of the visitor's IP, salted so it can't be reversed by lookup. */
export async function visitorHash(): Promise<string> {
  const h = await headers();
  const ip = (h.get("x-forwarded-for") ?? "").split(",")[0]?.trim() || h.get("x-real-ip") || "unknown";
  const salt = process.env.IP_HASH_SALT ?? process.env.SUPABASE_SECRET_KEY ?? "dkcn";
  return createHash("sha256").update(`${salt}:${ip}`).digest("hex").slice(0, 32);
}

/** True when this visitor has sent `max` or more entries to `table` in the last `minutes`. */
export async function isRateLimited(
  db: SupabaseClient,
  table: string,
  ipHash: string,
  max = 5,
  minutes = 60,
): Promise<boolean> {
  const since = new Date(Date.now() - minutes * 60_000).toISOString();
  const { count, error } = await db
    .from(table)
    .select("id", { count: "exact", head: true })
    .eq("ip_hash", ipHash)
    .gte("created_at", since);
  if (error) {
    console.error("[spam] rate check failed", error.message);
    return false;
  }
  return (count ?? 0) >= max;
}

const turnstileSecret = process.env.TURNSTILE_SECRET_KEY ?? "";
export const isTurnstileConfigured = Boolean(turnstileSecret && process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY);

/** Checks the Turnstile token when Turnstile is set up; passes otherwise. */
export async function passesTurnstile(fd: FormData): Promise<boolean> {
  if (!isTurnstileConfigured) return true;
  const token = String(fd.get("cf-turnstile-response") ?? "");
  if (!token) return false;
  try {
    const res = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
      method: "POST",
      body: new URLSearchParams({ secret: turnstileSecret, response: token }),
    });
    const data = (await res.json()) as { success?: boolean };
    return data.success === true;
  } catch {
    return false;
  }
}
