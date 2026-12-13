"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getCircleSettings } from "@dkcn/content";
import { getAdminClient } from "@/lib/supabase/admin";
import { createClient, getCurrentUser } from "@/lib/supabase/server";
import { esc, layout, sendEmail, siteUrl, teamInbox, button } from "@/lib/email";
import { createCheckoutLink, isPaymentsConfigured } from "@/lib/payments/flutterwave";
import { ORDER_REF_PREFIX } from "@/lib/payments/orders";
import { circlePlans } from "./plans";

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
  if (!profile) return { error, fields };

  const { data: existing } = await db.from("circle_members").select("status").eq("user_id", user.id).maybeSingle();
  if (existing && existing.status !== "declined") return { error: "You have already applied. Your application is shown on this page.", fields };

  // A declined applicant may apply again; the application goes back to pending.
  const { error: dbError } = await db.from("circle_members").upsert({
    user_id: user.id,
    ...profile,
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
         <p>${esc(profile.business_name)} · ${esc(profile.sector)} · ${esc(profile.town)}</p>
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

/** Approved applicants: record a pending order for the chosen plan, then go to Flutterwave's checkout. */
export async function startCircleMembership(_: CircleFormState, fd: FormData): Promise<CircleFormState> {
  const settings = await getCircleSettings();
  const plan = circlePlans(settings.prices).find((p) => p.key === String(fd.get("plan") ?? ""));
  const db = getAdminClient();
  if (!plan || !db || !isPaymentsConfigured) return { error: "Online payment isn't open yet. Please try again soon." };

  const user = await getCurrentUser();
  if (!user) redirect(`/account/sign-in?next=${encodeURIComponent(JOIN)}`);
  if (!user.email) return { error: "Your account has no email address. Please contact us." };

  const { data: member } = await db.from("circle_members").select("status, full_name").eq("user_id", user.id).maybeSingle();
  if (member?.status !== "approved") return { error: "Membership can be paid once your application has been approved." };

  const supabase = await createClient();
  const { data: profile } = await supabase.from("profiles").select("full_name").eq("id", user.id).maybeSingle();
  const name = profile?.full_name ?? member.full_name ?? null;
  const label = `City Builders' Circle membership, ${plan.label}`;

  const { data: order, error } = await db
    .from("orders")
    .insert({ user_id: user.id, email: user.email, name, product: "circle_membership", months: plan.months, label, amount: plan.price })
    .select("id")
    .single();
  if (error || !order) {
    console.error("[circle] order insert failed", error?.message);
    return { error: "Something went wrong. Please try again." };
  }

  let link: string;
  try {
    link = await createCheckoutLink({
      txRef: `${ORDER_REF_PREFIX}${order.id}`,
      amount: plan.price,
      email: user.email,
      name: name ?? undefined,
      redirectUrl: `${siteUrl}/city-builders/thank-you`,
      title: "Divine Keys Christian Network",
      description: label,
      paymentOptions: "card,mobilemoneyzambia",
      meta: { order_id: order.id },
    });
  } catch (e) {
    console.error("[circle] checkout failed", e);
    await db.from("orders").update({ status: "cancelled" }).eq("id", order.id);
    return { error: "We couldn't reach the payment service. Please try again in a moment." };
  }
  redirect(link);
}
