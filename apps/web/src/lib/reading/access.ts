import "server-only";
import { getAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";

/**
 * When the signed-in user's chain of periods in `table` that is running now
 * ends (follow-on periods, from renewing early, included), or null if none is
 * running. Uses the user's own session (row level security).
 */
export async function activePeriodEnd(table: "reading_access" | "circle_periods", circleTiers?: string[]): Promise<string | null> {
  if (!isSupabaseConfigured) return null;
  const supabase = await createClient();
  const now = new Date().toISOString();
  const base = () => (circleTiers ? supabase.from(table).select("ends_at").in("tier", circleTiers) : supabase.from(table).select("ends_at"));
  const { data } = await base().lte("starts_at", now).gt("ends_at", now).order("ends_at", { ascending: false }).limit(1);
  if (!data?.[0]) return null;
  const { data: later } = await base().gte("starts_at", now).order("ends_at", { ascending: false }).limit(1);
  return later?.[0]?.ends_at && later[0].ends_at > data[0].ends_at ? later[0].ends_at : data[0].ends_at;
}

/**
 * When the signed-in reader's library access ends (ISO time), or null if none
 * is running now. A General or Premium City Builders' Circle membership
 * includes the library (owner, 13 Dec 2026), so it counts too. Associate
 * membership opens only the books chosen in the Studio (see readerCanOpen).
 */
export async function getSubscriptionEnd(): Promise<string | null> {
  const [library, circle] = await Promise.all([activePeriodEnd("reading_access"), activePeriodEnd("circle_periods", ["general", "premium"])]);
  return library && circle ? (library > circle ? library : circle) : (library ?? circle);
}

/** Add days to a date. */
export function addDays(from: Date, days: number): Date {
  return new Date(from.getTime() + days * 24 * 60 * 60 * 1000);
}

/** The end of a period of months or days from a start. */
const periodEnd = (start: Date, length: { months?: number | null; days?: number | null }) =>
  length.days ? addDays(start, length.days) : addMonths(start, length.months ?? 1);

/** Add calendar months to a date. */
export function addMonths(from: Date, months: number): Date {
  const d = new Date(from);
  d.setUTCMonth(d.getUTCMonth() + months);
  return d;
}

/** When a new period for this reader starts: now, or when their current period ends. */
async function nextPeriodStart(db: NonNullable<ReturnType<typeof getAdminClient>>, userId: string): Promise<Date> {
  const { data: latest } = await db.from("reading_access").select("ends_at").eq("user_id", userId).order("ends_at", { ascending: false }).limit(1);
  const now = new Date();
  const currentEnd = latest?.[0]?.ends_at ? new Date(latest[0].ends_at) : null;
  return currentEnd && currentEnd > now ? currentEnd : now;
}

/**
 * Give a reader their paid period. It starts now, or when their current
 * period ends if they renew early, so no paid time is lost. Safe to call twice
 * for the same order (the order id is unique).
 */
export async function grantAccess(order: { id: string; user_id: string; months: number | null; days?: number | null }): Promise<void> {
  const db = getAdminClient();
  if (!db) return;
  const start = await nextPeriodStart(db, order.user_id);
  const { error } = await db.from("reading_access").insert({
    user_id: order.user_id,
    starts_at: start.toISOString(),
    ends_at: periodEnd(start, order).toISOString(),
    order_id: order.id,
  });
  // 23505: this order was already granted.
  if (error && error.code !== "23505") console.error("[access] grant failed", error.message);
}

/**
 * Library access given by the team (paid another way, or a gift). Follows on
 * from any period already running, like a renewal. Returns the new end date.
 */
export async function grantManualAccess(input: { userId: string; months?: number; days?: number; grantedBy: string; note: string | null }): Promise<string | null> {
  const db = getAdminClient();
  if (!db) return null;
  const start = await nextPeriodStart(db, input.userId);
  const ends = periodEnd(start, input).toISOString();
  const { error } = await db.from("reading_access").insert({
    user_id: input.userId,
    starts_at: start.toISOString(),
    ends_at: ends,
    source: "manual",
    granted_by: input.grantedBy,
    note: input.note,
  });
  if (error) {
    console.error("[access] manual grant failed", error.message);
    return null;
  }
  return ends;
}
