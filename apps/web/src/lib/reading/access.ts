import "server-only";
import { getAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";

/**
 * When the signed-in reader's library subscription ends (ISO time), or null
 * if none is running now. Uses the reader's own session (row level security).
 */
export async function getSubscriptionEnd(): Promise<string | null> {
  if (!isSupabaseConfigured) return null;
  const supabase = await createClient();
  const now = new Date().toISOString();
  const { data } = await supabase
    .from("reading_access")
    .select("ends_at")
    .lte("starts_at", now)
    .gt("ends_at", now)
    .order("ends_at", { ascending: false })
    .limit(1);
  if (!data?.[0]) return null;
  // Follow-on periods (renewed early) extend the end date.
  const { data: later } = await supabase.from("reading_access").select("ends_at").gte("starts_at", now).order("ends_at", { ascending: false }).limit(1);
  return later?.[0]?.ends_at && later[0].ends_at > data[0].ends_at ? later[0].ends_at : data[0].ends_at;
}

/** Add calendar months to a date. */
export function addMonths(from: Date, months: number): Date {
  const d = new Date(from);
  d.setUTCMonth(d.getUTCMonth() + months);
  return d;
}

/**
 * Give a reader their paid period. It starts now, or when their current
 * period ends if they renew early, so no paid time is lost. Safe to call twice
 * for the same order (the order id is unique).
 */
export async function grantAccess(order: { id: string; user_id: string; months: number }): Promise<void> {
  const db = getAdminClient();
  if (!db) return;
  const { data: latest } = await db.from("reading_access").select("ends_at").eq("user_id", order.user_id).order("ends_at", { ascending: false }).limit(1);
  const now = new Date();
  const currentEnd = latest?.[0]?.ends_at ? new Date(latest[0].ends_at) : null;
  const start = currentEnd && currentEnd > now ? currentEnd : now;
  const { error } = await db.from("reading_access").insert({
    user_id: order.user_id,
    starts_at: start.toISOString(),
    ends_at: addMonths(start, order.months).toISOString(),
    order_id: order.id,
  });
  // 23505: this order was already granted.
  if (error && error.code !== "23505") console.error("[access] grant failed", error.message);
}
