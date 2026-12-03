"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { getAdminClient } from "@/lib/supabase/admin";
import { getCurrentUser } from "@/lib/supabase/server";
import { siteUrl } from "@/lib/email";
import { cancelSubscriptions, createCheckoutLink, createMonthlyPlan, isPaymentsConfigured } from "./flutterwave";
import { formatKwacha, getDesignations, MAX_GIFT, MIN_GIFT } from "./designations";

export type GiveState = { error?: string; fields?: Record<string, string> };

const str = (fd: FormData, key: string, max: number) => String(fd.get(key) ?? "").trim().slice(0, max);
const isEmail = (s: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s);
const notReady: GiveState = { error: "Online giving isn't open yet. Please try again soon." };
const gatewayError = "We couldn't reach the payment service. Please try again in a moment.";

/** Find or create the gateway's monthly plan for this amount. */
async function monthlyPlanId(amount: number): Promise<number> {
  const db = getAdminClient()!;
  const { data } = await db.from("flw_payment_plans").select("plan_id").eq("amount", amount).maybeSingle();
  if (data) return Number(data.plan_id);
  const planId = await createMonthlyPlan(amount);
  await db.from("flw_payment_plans").upsert({ amount, plan_id: planId });
  return planId;
}

/** Give page: record a pending gift (and partnership), then send the giver to Flutterwave's checkout. */
export async function startGift(_: GiveState, fd: FormData): Promise<GiveState> {
  const db = getAdminClient();
  if (!db || !isPaymentsConfigured) return notReady;

  const fields = {
    amount: str(fd, "amount", 12),
    designation: str(fd, "designation", 120),
    frequency: str(fd, "frequency", 10),
    method: str(fd, "method", 20),
    name: str(fd, "name", 120),
    email: str(fd, "email", 254).toLowerCase(),
    phone: str(fd, "phone", 30),
  };
  if (String(fd.get("website") ?? "")) return { error: "Please try again." };

  // The amount is checked here on the server; the browser only suggests it.
  const amount = Math.round(Number(fields.amount.replace(/[^\d.]/g, "")) * 100) / 100;
  if (!Number.isFinite(amount) || amount < MIN_GIFT) return { error: `Please enter an amount of at least ${formatKwacha(MIN_GIFT)}.`, fields };
  if (amount > MAX_GIFT) return { error: `For gifts above ${formatKwacha(MAX_GIFT)}, please contact us and we'll help.`, fields };
  const designation = (await getDesignations()).find((d) => d.value === fields.designation);
  if (!designation) return { error: "Please choose where your gift should go.", fields };
  if (!fields.name) return { error: "Please enter your name for the receipt.", fields };
  if (!isEmail(fields.email)) return { error: "Please enter a valid email address for your receipt.", fields };

  const monthly = fields.frequency === "monthly";
  const method = fields.method === "card" ? "card" : "mobile_money";
  const user = await getCurrentUser();
  const person = { user_id: user?.id ?? null, email: fields.email, name: fields.name, phone: fields.phone || null };

  let partnershipId: string | null = null;
  let planId: number | null = null;
  if (monthly) {
    if (method === "card") {
      try {
        planId = await monthlyPlanId(amount);
      } catch (error) {
        console.error("[give] plan failed", error);
        return { error: gatewayError, fields };
      }
    }
    const { data: p, error } = await db
      .from("partnerships")
      .insert({ ...person, amount, designation: designation.value, designation_label: designation.label, method, flw_plan_id: planId })
      .select("id")
      .single();
    if (error) {
      console.error("[give] partnership insert failed", error.message);
      return { error: "Something went wrong. Please try again.", fields };
    }
    partnershipId = p.id;
  }

  const { data: gift, error } = await db
    .from("gifts")
    .insert({
      ...person,
      partnership_id: partnershipId,
      amount,
      designation: designation.value,
      designation_label: designation.label,
      kind: monthly ? "monthly_first" : "one_time",
    })
    .select("id")
    .single();
  if (error) {
    console.error("[give] gift insert failed", error.message);
    return { error: "Something went wrong. Please try again.", fields };
  }

  let link: string;
  try {
    link = await createCheckoutLink({
      txRef: gift.id,
      amount,
      email: fields.email,
      name: fields.name,
      phone: fields.phone,
      redirectUrl: `${siteUrl}/partner/give/thank-you`,
      title: "Divine Keys Christian Network",
      description: `${monthly ? "Monthly partnership" : "Gift"}: ${designation.label}`,
      paymentOptions: monthly && method === "card" ? "card" : monthly ? "mobilemoneyzambia" : "card,mobilemoneyzambia",
      paymentPlanId: planId,
      meta: { gift_id: gift.id, ...(partnershipId ? { partnership_id: partnershipId } : {}) },
    });
  } catch (error) {
    console.error("[give] checkout failed", error);
    await db.from("gifts").update({ status: "cancelled" }).eq("id", gift.id);
    return { error: gatewayError, fields };
  }
  redirect(link);
}

/** Monthly mobile money reminder link: start this month's gift for a partnership. */
export async function startRenewal(fd: FormData): Promise<void> {
  const token = str(fd, "token", 40);
  const db = getAdminClient();
  if (!db || !isPaymentsConfigured || !/^[0-9a-f-]{36}$/i.test(token)) redirect("/partner/give");

  const { data: p } = await db.from("partnerships").select("*").eq("pay_token", token).eq("status", "active").maybeSingle();
  if (!p) redirect("/partner/give");

  const { data: gift, error } = await db
    .from("gifts")
    .insert({
      user_id: p.user_id,
      partnership_id: p.id,
      email: p.email,
      name: p.name,
      phone: p.phone,
      amount: p.amount,
      designation: p.designation,
      designation_label: p.designation_label,
      kind: "monthly_reminder",
    })
    .select("id")
    .single();
  if (error) redirect(`/partner/give/renew/${token}?error=1`);

  let link = "";
  try {
    link = await createCheckoutLink({
      txRef: gift.id,
      amount: Number(p.amount),
      email: p.email,
      name: p.name,
      phone: p.phone,
      redirectUrl: `${siteUrl}/partner/give/thank-you`,
      title: "Divine Keys Christian Network",
      description: `Monthly partnership: ${p.designation_label}`,
      paymentOptions: "mobilemoneyzambia,card",
      meta: { gift_id: gift.id, partnership_id: p.id },
    });
  } catch (e) {
    console.error("[renew] checkout failed", e);
    await db.from("gifts").update({ status: "cancelled" }).eq("id", gift.id);
    redirect(`/partner/give/renew/${token}?error=1`);
  }
  redirect(link);
}

/** Account page: a signed-in partner stops their monthly partnership. */
export async function cancelPartnership(fd: FormData): Promise<void> {
  const id = str(fd, "id", 40);
  const user = await getCurrentUser();
  const db = getAdminClient();
  if (!user || !db) redirect("/account");

  const { data: p } = await db.from("partnerships").select("*").eq("id", id).eq("user_id", user.id).neq("status", "cancelled").maybeSingle();
  if (!p) redirect("/account");

  if (p.method === "card" && p.flw_plan_id && isPaymentsConfigured) {
    try {
      await cancelSubscriptions(p.email, Number(p.flw_plan_id));
    } catch (error) {
      console.error("[partnership] gateway cancel failed", error);
      redirect("/account?partnership=error");
    }
  }
  await db.from("partnerships").update({ status: "cancelled", cancelled_at: new Date().toISOString(), next_reminder_on: null }).eq("id", p.id);
  revalidatePath("/account");
  redirect("/account?partnership=cancelled");
}
