import "server-only";
import { circleTierRank, CIRCLE_TIERS, type CircleTier } from "@dkcn/content";
import { getAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { activePeriodEnd, addMonths } from "@/lib/reading/access";

export type CircleStatus = "pending" | "approved" | "declined";

export type CircleMember = {
  user_id: string;
  full_name: string;
  business_name: string;
  sector: string;
  town: string;
  whatsapp: string;
  wants_to_learn: string;
  can_offer: string;
  status: CircleStatus;
  /** Category asked for, or approved by the team. */
  tier: CircleTier;
  in_directory: boolean;
  decision_note: string | null;
  decided_at: string | null;
  applied_at: string;
};

/** When the signed-in user's Circle membership ends, or null if none is running now. */
export async function getCircleEnd(): Promise<string | null> {
  if (!isSupabaseConfigured) return null;
  return activePeriodEnd("circle_periods");
}

export type MyCircle = {
  member: CircleMember | null;
  /** When the running membership ends (follow-on years included), or null. */
  endsAt: string | null;
  /** Category of the membership running now (the highest, if periods differ), or null. */
  tier: CircleTier | null;
  /** Categories of the periods running now or paid ahead: what an upgrade covers. */
  periodsAhead: CircleTier[];
};

/** The highest category in a list, or null. */
const highest = (tiers: CircleTier[]): CircleTier | null =>
  tiers.reduce<CircleTier | null>((best, t) => (best === null || circleTierRank(t) > circleTierRank(best) ? t : best), null);

/** The signed-in user's application / member profile and membership. */
export async function getMyCircle(): Promise<MyCircle> {
  if (!isSupabaseConfigured) return { member: null, endsAt: null, tier: null, periodsAhead: [] };
  const supabase = await createClient();
  const now = new Date().toISOString();
  const [{ data }, endsAt, { data: periods }] = await Promise.all([
    supabase.from("circle_members").select("*").maybeSingle<CircleMember>(),
    getCircleEnd(),
    supabase.from("circle_periods").select("starts_at, ends_at, tier").gt("ends_at", now),
  ]);
  const rows = (periods ?? []) as { starts_at: string; ends_at: string; tier: CircleTier }[];
  const running = rows.filter((p) => new Date(p.starts_at).getTime() <= Date.now());
  const tier = endsAt ? (highest(running.map((p) => p.tier)) ?? "general") : null;
  return { member: data ?? null, endsAt, tier, periodsAhead: endsAt ? rows.map((p) => p.tier) : [] };
}

/** Categories of a member's periods running now or paid ahead (server, for upgrade prices). */
export async function periodsAheadFor(userId: string): Promise<CircleTier[]> {
  const db = getAdminClient();
  if (!db) return [];
  const { data } = await db.from("circle_periods").select("tier").eq("user_id", userId).gt("ends_at", new Date().toISOString());
  return ((data ?? []) as { tier: CircleTier }[]).map((p) => p.tier);
}

type Db = NonNullable<ReturnType<typeof getAdminClient>>;

/** When a new membership period starts: now, or when the current one ends. */
async function nextStart(db: Db, userId: string): Promise<Date> {
  const { data } = await db.from("circle_periods").select("ends_at").eq("user_id", userId).order("ends_at", { ascending: false }).limit(1);
  const now = new Date();
  const end = data?.[0]?.ends_at ? new Date(data[0].ends_at) : null;
  return end && end > now ? end : now;
}

/**
 * Give a member a paid period. Follows on from a running one (early renewal).
 * Safe to call twice for the same order (order id is unique). Library access
 * comes with it: getSubscriptionEnd() counts running membership periods.
 */
export async function grantCircle(order: { id: string; user_id: string; months: number | null; tier?: CircleTier | null }): Promise<void> {
  const db = getAdminClient();
  if (!db || !order.months) return;
  const start = await nextStart(db, order.user_id);
  const { error } = await db.from("circle_periods").insert({
    user_id: order.user_id,
    starts_at: start.toISOString(),
    ends_at: addMonths(start, order.months).toISOString(),
    order_id: order.id,
    tier: order.tier ?? "general",
  });
  if (error && error.code !== "23505") console.error("[circle] grant failed", error.message);
}

/** Membership given by the team (paid another way, or free). Returns the new end date. */
export async function grantManualCircle(input: { userId: string; months: number; tier: CircleTier; grantedBy: string; note: string | null }): Promise<string | null> {
  const db = getAdminClient();
  if (!db) return null;
  const start = await nextStart(db, input.userId);
  const ends = addMonths(start, input.months).toISOString();
  const { error } = await db.from("circle_periods").insert({
    user_id: input.userId,
    starts_at: start.toISOString(),
    ends_at: ends,
    source: "manual",
    tier: input.tier,
    granted_by: input.grantedBy,
    note: input.note,
  });
  if (error) {
    console.error("[circle] manual grant failed", error.message);
    return null;
  }
  return ends;
}

/**
 * Move a member up to `target` (General or Premium): every lower period
 * running now or paid ahead takes the new category, end dates unchanged. From
 * a paid upgrade order or by the team. Safe to repeat. Returns how many
 * periods changed.
 */
export async function upgradeCircle(input: { userId: string; target: CircleTier; orderId?: string | null }): Promise<number> {
  const db = getAdminClient();
  if (!db) return 0;
  const lower = CIRCLE_TIERS.filter((t) => circleTierRank(t) < circleTierRank(input.target));
  if (!lower.length) return 0;
  const { data, error } = await db
    .from("circle_periods")
    .update({ tier: input.target, upgrade_order_id: input.orderId ?? null })
    .eq("user_id", input.userId)
    .in("tier", lower)
    .gt("ends_at", new Date().toISOString())
    .select("id");
  if (error) console.error("[circle] upgrade failed", error.message);
  // Renewals follow the member's category (never moved down here).
  await db.from("circle_members").update({ tier: input.target, updated_at: new Date().toISOString() }).eq("user_id", input.userId).in("tier", lower);
  return data?.length ?? 0;
}
