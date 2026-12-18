"use server";

import { redirect } from "next/navigation";
import { getBundle, getEbookBook, isBundleAvailable, isEbookForSale } from "@dkcn/content";
import { getAdminClient } from "@/lib/supabase/admin";
import { createClient, getCurrentUser } from "@/lib/supabase/server";
import { siteUrl } from "@/lib/email";
import { createCheckoutLink, isPaymentsConfigured } from "@/lib/payments/flutterwave";
import { ORDER_REF_PREFIX } from "@/lib/payments/orders";
import { ownedBooks, ownsBook } from "./access";
import { createDownloadToken, isDownloadConfigured } from "./links";

export type BuyEbookState = { error?: string };

const slugOk = (s: unknown): s is string => typeof s === "string" && /^[a-z0-9-]{1,200}$/.test(s);

/**
 * Bookstore "Buy the ebook": record a pending order at the price set in the
 * Studio (never a price from the browser), then go to Flutterwave's checkout.
 */
export async function startEbookPurchase(_: BuyEbookState, fd: FormData): Promise<BuyEbookState> {
  const slug = fd.get("book");
  if (!slugOk(slug)) return { error: "This book isn't available as an ebook." };
  const book = await getEbookBook(slug);
  const db = getAdminClient();
  if (!book || !isEbookForSale(book)) return { error: "This book isn't available as an ebook yet." };
  if (!db || !isPaymentsConfigured || !isDownloadConfigured()) return { error: "Ebook sales aren't open yet. Please try again soon." };

  const user = await getCurrentUser();
  if (!user) redirect(`/account/sign-in?next=${encodeURIComponent(`/bookstore/${slug}#ebook`)}`);
  if (!user.email) return { error: "Your account has no email address. Please contact us." };
  if (await ownsBook(slug)) redirect("/account?ebook=owned#ebooks");

  const supabase = await createClient();
  const { data: profile } = await supabase.from("profiles").select("full_name").eq("id", user.id).maybeSingle();
  const price = Number(book.ebookPriceZmw);
  const { data: order, error } = await db
    .from("orders")
    .insert({
      user_id: user.id,
      email: user.email,
      name: profile?.full_name ?? null,
      product: "ebook",
      months: null,
      book_slug: slug,
      label: `Ebook: ${book.title}`.slice(0, 200),
      amount: price,
    })
    .select("id")
    .single();
  if (error || !order) {
    console.error("[ebooks] order insert failed", error?.message);
    return { error: "Something went wrong. Please try again." };
  }

  let link: string;
  try {
    link = await createCheckoutLink({
      txRef: `${ORDER_REF_PREFIX}${order.id}`,
      amount: price,
      email: user.email,
      name: profile?.full_name ?? undefined,
      redirectUrl: `${siteUrl}/bookstore/thank-you`,
      title: "Divine Keys Publishing",
      description: `Ebook: ${book.title}`,
      paymentOptions: "card,mobilemoneyzambia",
      meta: { order_id: order.id },
    });
  } catch (e) {
    console.error("[ebooks] checkout failed", e);
    await db.from("orders").update({ status: "cancelled" }).eq("id", order.id);
    return { error: "We couldn't reach the payment service. Please try again in a moment." };
  }
  redirect(link);
}

/**
 * Bundle page "Buy the bundle" (ebook sets, 18 Dec 2026): one order at the
 * bundle price set in the Studio, then Flutterwave's checkout. Once paid,
 * every book in the bundle is the buyer's, as if bought one by one.
 */
export async function startBundlePurchase(_: BuyEbookState, fd: FormData): Promise<BuyEbookState> {
  const slug = fd.get("bundle");
  if (!slugOk(slug)) return { error: "This bundle isn't available." };
  const bundle = await getBundle(slug);
  const db = getAdminClient();
  if (!bundle || bundle.format !== "ebook" || !isBundleAvailable(bundle)) return { error: "This bundle isn't available yet." };
  if (!db || !isPaymentsConfigured || !isDownloadConfigured()) return { error: "Ebook sales aren't open yet. Please try again soon." };

  const back = `/bookstore/bundles/${slug}`;
  const user = await getCurrentUser();
  if (!user) redirect(`/account/sign-in?next=${encodeURIComponent(back)}`);
  if (!user.email) return { error: "Your account has no email address. Please contact us." };
  const owned = await ownedBooks(bundle.books.map((b) => b.slug));
  if (owned.length === bundle.books.length) redirect("/account?ebook=owned#ebooks");
  if (owned.length) {
    const titles = bundle.books.filter((b) => owned.includes(b.slug)).map((b) => b.title);
    return { error: `You already own ${titles.join(" and ")}. To avoid paying twice, buy the other books in this bundle one by one.` };
  }

  const supabase = await createClient();
  const { data: profile } = await supabase.from("profiles").select("full_name").eq("id", user.id).maybeSingle();
  const price = Number(bundle.priceZmw);
  const { data: order, error } = await db
    .from("orders")
    .insert({
      user_id: user.id,
      email: user.email,
      name: profile?.full_name ?? null,
      product: "ebook_bundle",
      months: null,
      book_slug: slug,
      bundle_books: bundle.books.map((b) => ({ slug: b.slug, title: b.title.slice(0, 300) })),
      label: `Ebook bundle: ${bundle.title}`.slice(0, 200),
      amount: price,
    })
    .select("id")
    .single();
  if (error || !order) {
    console.error("[ebooks] bundle order insert failed", error?.message);
    return { error: "Something went wrong. Please try again." };
  }

  let link: string;
  try {
    link = await createCheckoutLink({
      txRef: `${ORDER_REF_PREFIX}${order.id}`,
      amount: price,
      email: user.email,
      name: profile?.full_name ?? undefined,
      redirectUrl: `${siteUrl}/bookstore/thank-you`,
      title: "Divine Keys Publishing",
      description: `Ebook bundle: ${bundle.title}`,
      paymentOptions: "card,mobilemoneyzambia",
      meta: { order_id: order.id },
    });
  } catch (e) {
    console.error("[ebooks] bundle checkout failed", e);
    await db.from("orders").update({ status: "cancelled" }).eq("id", order.id);
    return { error: "We couldn't reach the payment service. Please try again in a moment." };
  }
  redirect(link);
}

/** Account page "Download EPUB": a signed 24-hour link for this reader and book. */
export async function downloadEbook(fd: FormData): Promise<void> {
  const slug = fd.get("book");
  if (!slugOk(slug)) redirect("/account#ebooks");
  const user = await getCurrentUser();
  if (!user) redirect(`/account/sign-in?next=${encodeURIComponent("/account#ebooks")}`);
  if (!(await ownsBook(slug)) || !isDownloadConfigured()) redirect("/account?ebook=unavailable#ebooks");
  redirect(`/api/ebooks/download?t=${createDownloadToken(user.id, slug)}`);
}
