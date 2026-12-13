"use server";

import { redirect } from "next/navigation";
import { getAssociateBookSlugs, getBookChapterBody, getChapterBody, getSiteSettings, getVolumeBookSlug, type RichText } from "@dkcn/content";
import { getAdminClient } from "@/lib/supabase/admin";
import { createClient, getCurrentUser } from "@/lib/supabase/server";
import { siteUrl } from "@/lib/email";
import { createCheckoutLink, isPaymentsConfigured } from "@/lib/payments/flutterwave";
import { ORDER_REF_PREFIX } from "@/lib/payments/orders";
import { activePeriodEnd, getSubscriptionEnd } from "./access";
import { ownsBook } from "@/lib/ebooks/access";
import { plansFromSettings } from "./plans";

export type ChapterLoad = { state: "ok"; body: RichText } | { state: "signin" } | { state: "subscribe" } | { state: "missing" };

const slugOk = (s: string) => /^[a-z0-9-]{1,200}$/.test(s);

/** Where a chapter lives: a DKSE volume or another book in the library. */
export type ChapterSource = { type: "volume" | "book"; slug: string };

/**
 * A subscribers-only chapter: its text is sent only to a signed-in reader
 * with a library subscription running now, or who has bought this book.
 */
export async function loadLockedChapter(source: ChapterSource, chapter: string): Promise<ChapterLoad> {
  if ((source?.type !== "volume" && source?.type !== "book") || !slugOk(source.slug) || !slugOk(chapter)) return { state: "missing" };
  const user = await getCurrentUser();
  if (!user) return { state: "signin" };
  if (!(await readerCanOpen(source))) return { state: "subscribe" };
  const body = source.type === "book" ? await getBookChapterBody(source.slug, chapter) : await getChapterBody(source.slug, chapter);
  return body ? { state: "ok", body } : { state: "missing" };
}

/**
 * A library subscription running now (or a General/Premium Circle
 * membership), this book bought (bought ebooks stay open online for good), or
 * an Associate Circle membership and this book is one chosen for Associates.
 */
async function readerCanOpen(source: ChapterSource): Promise<boolean> {
  if (await getSubscriptionEnd()) return true;
  // Purchases and the Associate list are kept per Bookstore book.
  const bookSlug = source.type === "book" ? source.slug : await getVolumeBookSlug(source.slug);
  if (!bookSlug) return false;
  if (await ownsBook(bookSlug)) return true;
  const [associate, books] = await Promise.all([activePeriodEnd("circle_periods", ["associate"]), getAssociateBookSlugs()]);
  return !!associate && books.includes(bookSlug);
}

/**
 * For chapter lists: whether the signed-in reader can open every chapter of
 * this volume or book, so the subscribers-only marks can be hidden for them.
 */
export async function canReadWholeBook(source: ChapterSource): Promise<boolean> {
  if ((source?.type !== "volume" && source?.type !== "book") || !slugOk(source.slug)) return false;
  if (!(await getCurrentUser())) return false;
  return readerCanOpen(source);
}

/** For the Subscribe page: when the reader's subscription ends, if signed in and subscribed. */
export async function getMySubscription(): Promise<{ signedIn: boolean; endsAt: string | null }> {
  const user = await getCurrentUser();
  return { signedIn: !!user, endsAt: user ? await getSubscriptionEnd() : null };
}

export type SubscribeState = { error?: string };

/** Subscribe page: record a pending order for the chosen plan, then go to Flutterwave's checkout. */
export async function startSubscription(_: SubscribeState, fd: FormData): Promise<SubscribeState> {
  const key = String(fd.get("plan") ?? "");
  const plan = plansFromSettings(await getSiteSettings()).find((p) => p.key === key);
  const db = getAdminClient();
  if (!plan || !db || !isPaymentsConfigured) return { error: "Subscriptions aren't open yet. Please try again soon." };

  const user = await getCurrentUser();
  if (!user) redirect(`/account/sign-in?next=${encodeURIComponent("/subscribe")}`);
  if (!user.email) return { error: "Your account has no email address. Please contact us." };

  const supabase = await createClient();
  const { data: profile } = await supabase.from("profiles").select("full_name").eq("id", user.id).maybeSingle();

  const { data: order, error } = await db
    .from("orders")
    .insert({
      user_id: user.id,
      email: user.email,
      name: profile?.full_name ?? null,
      months: plan.months,
      days: plan.days,
      label: plan.days ? `Library pass, ${plan.label}` : `Library subscription, ${plan.label}`,
      amount: plan.price,
    })
    .select("id")
    .single();
  if (error || !order) {
    console.error("[subscribe] order insert failed", error?.message);
    return { error: "Something went wrong. Please try again." };
  }

  let link: string;
  try {
    link = await createCheckoutLink({
      txRef: `${ORDER_REF_PREFIX}${order.id}`,
      amount: plan.price,
      email: user.email,
      name: profile?.full_name ?? undefined,
      redirectUrl: `${siteUrl}/subscribe/thank-you`,
      title: "Divine Keys Christian Network",
      description: plan.days ? `Library pass, ${plan.label}` : `Library subscription, ${plan.label}`,
      paymentOptions: "card,mobilemoneyzambia",
      meta: { order_id: order.id },
    });
  } catch (e) {
    console.error("[subscribe] checkout failed", e);
    await db.from("orders").update({ status: "cancelled" }).eq("id", order.id);
    return { error: "We couldn't reach the payment service. Please try again in a moment." };
  }
  redirect(link);
}
