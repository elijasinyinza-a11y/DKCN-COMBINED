"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { circleTierLabel, getCircleSettings, type CircleTier } from "@dkcn/content";
import { getAdminClient } from "@/lib/supabase/admin";
import { createClient, getCurrentUser } from "@/lib/supabase/server";
import { esc, layout, sendEmail, siteUrl, teamInbox, button } from "@/lib/email";
import { createCheckoutLink, isPaymentsConfigured } from "@/lib/payments/flutterwave";
import { ORDER_REF_PREFIX } from "@/lib/payments/orders";
import { circlePlans, isTier, upgradeQuote } from "./plans";
import { periodsAheadFor } from "./access";

export type CircleFormState = { error?: string; ok?: boolean; message?: string; fields?: Record<string, string> };

const JOIN = "/city-builders/join";

const clean = (v: FormDataEntryValue | null, max: number) =>
  String(v ?? "")
    .replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, "")
    .trim()
    .slice(0, max);
const oneLine = (v: FormDataEntryValue | null, max: number) => clean(v, max).replace(/\s+/g, " ");

/** "+260 97 123 4567", "0971234567" (Zambia) → "+260971234567"; null if it doesn't look like a number. */
function normaliseWhatsapp(raw: string): string | null {
  let d = raw.replace(/[^\d+]/g, "");
  if (d.startsWith("00")) d = `+${d.slice(2)}`;
  if (/^0[79]\d{8}$/.test(d)) d = `+260${d.slice(1)}`;
  if (!d.startsWith("+")) d = `+${d}`;
  return /^\+[1-9]\d{7,14}$/.test(d) ? d : null;
}

type Profile = { full_name: string; business_name: string; sector: string; town: string; whatsapp: string; wants_to_learn: string; can_offer: string };

async function readProfile(fd: FormData): Promise<{ profile?: Profile; error?: string; fields: Record<string, string> }> {
  const fields = {
    full_name: oneLine(fd.get("full_name"), 120),
    business_name: oneLine(fd.get("business_name"), 160),
    sector: oneLine(fd.get("sector"), 80),
    town: oneLine(fd.get("town"), 80),
    whatsapp: oneLine(fd.get("whatsapp"), 30),
    wants_to_learn: clean(fd.get("wants_to_learn"), 1000),
    can_offer: clean(fd.get("can_offer"), 1000),
  };
  if (fields.full_name.length < 2) return { fields, error: "Please give your full name." };
  if (!fields.business_name || !fields.sector || !fields.town) return { fields, error: "Please fill in your business, sector and town." };
  const whatsapp = normaliseWhatsapp(fields.whatsapp);
  if (!whatsapp) return { fields, error: "Please give your WhatsApp number with the country code, e.g. +260 97 123 4567." };
  if (!fields.wants_to_learn || !fields.can_offer) return { fields, error: "Please tell us what you want to learn and what you can offer other members." };
  return { fields, profile: { ...fields, whatsapp } };
}

/** Join form: send an application. The team approves it before the member pays. */
export async function applyToCircle(_: CircleFormState, fd: FormData): Promise<CircleFormState> {
  if (String(fd.get("website") ?? "")) return { ok: true };
  const user = await getCurrentUser();
  if (!user) redirect(`/account/sign-in?next=${encodeURIComponent(JOIN)}`);
  const db = getAdminClient();
  if (!db) return { error: "Applications aren't open yet. Please try again soon." };
  const { profile, error, fields } = await readProfile(fd);
  const tier = fd.get("tier");
  if (!profile) return { error, fields: { ...fields, tier: String(tier ?? "") } };
  if (!isTier(tier)) return { error: "Please choose Associate, General or Premium membership.", fields };

  const { data: existing } = await db.from("circle_members").select("status").eq("user_id", user.id).maybeSingle();
  if (existing && existing.status !== "declined") return { error: "You have already applied. Your application is shown on this page.", fields };

  // A declined applicant may apply again; the application goes back to pending.
  const { error: dbError } = await db.from("circle_members").upsert({
    user_id: user.id,
    ...profile,
    tier,
    status: "pending",
    decided_by: null,
    decided_at: null,
    decision_note: null,
    applied_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  });
  if (dbError) {
    console.error("[circle] apply failed", dbError.message);
    return { error: "Something went wrong. Please try again.", fields };
  }

  if (teamInbox) {
    await sendEmail({
      to: teamInbox,
      subject: `City Builders' Circle application: ${profile.full_name}`,
      html: layout(
        "New application",
        `<p><strong>${esc(profile.full_name)}</strong> (${esc(user.email ?? "")}) has applied to join City Builders' Circle.</p>
         <p>Category: <strong>${esc(circleTierLabel(tier))}</strong> · ${esc(profile.business_name)} · ${esc(profile.sector)} · ${esc(profile.town)}</p>
         ${button(`${siteUrl}/account/team?tab=members`, "Review applications")}`,
      ),
      text: `${profile.full_name} (${user.email}) has applied to join City Builders' Circle. Review: ${siteUrl}/account/team?tab=members`,
    });
  }
  revalidatePath(JOIN);
  return { ok: true, message: "Thank you. Your application has been sent. The team will review it and you'll hear from us by email." };
}

/** Members' area: update your profile and whether you appear in the directory. */
export async function updateCircleProfile(_: CircleFormState, fd: FormData): Promise<CircleFormState> {
  const user = await getCurrentUser();
  if (!user) redirect(`/account/sign-in?next=${encodeURIComponent("/city-builders/members")}`);
  const db = getAdminClient();
  if (!db) return { error: "Something went wrong. Please try again." };
  const { profile, error, fields } = await readProfile(fd);
  if (!profile) return { error, fields };
  const { data, error: dbError } = await db
    .from("circle_members")
    .update({ ...profile, in_directory: fd.get("in_directory") === "on", updated_at: new Date().toISOString() })
    .eq("user_id", user.id)
    .eq("status", "approved")
    .select("user_id");
  if (dbError || !data?.length) {
    if (dbError) console.error("[circle] profile update failed", dbError.message);
    return { error: "Your profile couldn't be saved. Please try again.", fields };
  }
  revalidatePath("/city-builders/members");
  return { ok: true, message: "Your profile is saved." };
}

/** Start a Flutterwave checkout for a recorded order. */
async function checkout(db: NonNullable<ReturnType<typeof getAdminClient>>, input: { orderId: string; amount: number; email: string; name: string | null; label: string }): Promise<CircleFormState> {
  let link: string;
  try {
    link = await createCheckoutLink({
      txRef: `${ORDER_REF_PREFIX}${input.orderId}`,
      amount: input.amount,
      email: input.email,
      name: input.name ?? undefined,
      redirectUrl: `${siteUrl}/city-builders/thank-you`,
      title: "Divine Keys Christian Network",
      description: input.label,
      paymentOptions: "card,mobilemoneyzambia",
      meta: { order_id: input.orderId },
    });
  } catch (e) {
    console.error("[circle] checkout failed", e);
    await db.from("orders").update({ status: "cancelled" }).eq("id", input.orderId);
    return { error: "We couldn't reach the payment service. Please try again in a moment." };
  }
  redirect(link);
}

/** Approved member, signed in: their row and a display name. */
async function approvedMember() {
  const user = await getCurrentUser();
  if (!user) redirect(`/account/sign-in?next=${encodeURIComponent(JOIN)}`);
  const db = getAdminClient();
  if (!db) return null;
  const { data: member } = await db.from("circle_members").select("status, full_name, tier").eq("user_id", user.id).maybeSingle();
  const supabase = await createClient();
  const { data: profile } = await supabase.from("profiles").select("full_name").eq("id", user.id).maybeSingle();
  return { user, db, member: member as { status: string; full_name: string; tier: CircleTier } | null, name: (profile?.full_name ?? member?.full_name ?? null) as string | null };
}

/**
 * Approved applicants and members: pay for a year in the category the team
 * approved. Renewing early adds the year after the current one.
 */
export async function startCircleMembership(_: CircleFormState, fd: FormData): Promise<CircleFormState> {
  const settings = await getCircleSettings();
  const ctx = await approvedMember();
  if (!ctx || !isPaymentsConfigured) return { error: "Online payment isn't open yet. Please try again soon." };
  const { user, db, member, name } = ctx;
  if (!user.email) return { error: "Your account has no email address. Please contact us." };
  if (member?.status !== "approved") return { error: "Membership can be paid once your application has been approved." };
  const plan = circlePlans(settings.prices).find((p) => p.tier === member.tier);
  if (!plan || String(fd.get("tier") ?? "") !== plan.tier) return { error: "Please refresh the page and try again." };
  const label = `City Builders' Circle ${plan.label} membership, 1 year`;

  const { data: order, error } = await db
    .from("orders")
    .insert({ user_id: user.id, email: user.email, name, product: "circle_membership", months: 12, tier: plan.tier, label, amount: plan.price })
    .select("id")
    .single();
  if (error || !order) {
    console.error("[circle] order insert failed", error?.message);
    return { error: "Something went wrong. Please try again." };
  }
  return checkout(db, { orderId: order.id, amount: plan.price, email: user.email, name, label });
}

/**
 * Associate and General members: move up for the rest of the year by paying
 * the difference (owner, 13 Dec 2026). Covers every lower year running now or
 * already paid ahead, so the end date stays the same.
 */
export async function startCircleUpgrade(_: CircleFormState, fd: FormData): Promise<CircleFormState> {
  const settings = await getCircleSettings();
  const ctx = await approvedMember();
  if (!ctx || !isPaymentsConfigured) return { error: "Upgrading online isn't open yet. Please try again soon." };
  const { user, db, member, name } = ctx;
  if (!user.email) return { error: "Your account has no email address. Please contact us." };
  if (member?.status !== "approved") return { error: "Please refresh the page and try again." };
  const target = fd.get("target");
  if (!isTier(target) || target === "associate") return { error: "Please refresh the page and try again." };
  const periods = await periodsAheadFor(user.id);
  const quote = upgradeQuote(settings.prices, periods, target);
  if (!quote) return { error: `There is no membership running to move up to ${circleTierLabel(target)}.` };
  // The page shows the price; refuse if it changed in between.
  if (Number(fd.get("amount")) !== quote.amount) return { error: "The upgrade price has changed. Please refresh the page and try again." };
  const label = `City Builders' Circle upgrade to ${circleTierLabel(target)}${quote.years > 1 ? ` (${quote.years} years)` : ""}`;

  const { data: order, error } = await db
    .from("orders")
    .insert({ user_id: user.id, email: user.email, name, product: "circle_upgrade", tier: target, label, amount: quote.amount })
    .select("id")
    .single();
  if (error || !order) {
    console.error("[circle] upgrade order insert failed", error?.message);
    return { error: "Something went wrong. Please try again." };
  }
  return checkout(db, { orderId: order.id, amount: quote.amount, email: user.email, name, label });
}
