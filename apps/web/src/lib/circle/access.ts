import "server-only";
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

/** The signed-in user's application / member profile and membership end. */
export async function getMyCircle(): Promise<{ member: CircleMember | null; endsAt: string | null }> {
  if (!isSupabaseConfigured) return { member: null, endsAt: null };
  const supabase = await createClient();
  const [{ data }, endsAt] = await Promise.all([supabase.from("circle_members").select("*").maybeSingle<CircleMember>(), getCircleEnd()]);
  return { member: data ?? null, endsAt };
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
export async function grantCircle(order: { id: string; user_id: string; months: number | null }): Promise<void> {
  const db = getAdminClient();
  if (!db || !order.months) return;
  const start = await nextStart(db, order.user_id);
  const { error } = await db.from("circle_periods").insert({
    user_id: order.user_id,
    starts_at: start.toISOString(),
    ends_at: addMonths(start, order.months).toISOString(),
    order_id: order.id,
  });
  if (error && error.code !== "23505") console.error("[circle] grant failed", error.message);
}

/** Membership given by the team (paid another way, or free). Returns the new end date. */
export async function grantManualCircle(input: { userId: string; months: number; grantedBy: string; note: string | null }): Promise<string | null> {
  const db = getAdminClient();
  if (!db) return null;
  const start = await nextStart(db, input.userId);
  const ends = addMonths(start, input.months).toISOString();
  const { error } = await db.from("circle_periods").insert({
    user_id: input.userId,
    starts_at: start.toISOString(),
    ends_at: ends,
    source: "manual",
    granted_by: input.grantedBy,
    note: input.note,
  });
  if (error) {
    console.error("[circle] manual grant failed", error.message);
    return null;
  }
  return ends;
}
