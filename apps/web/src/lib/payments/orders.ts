import "server-only";
import { getAdminClient } from "@/lib/supabase/admin";
import { esc, layout, sendEmail, siteUrl, button } from "@/lib/email";
import { grantAccess } from "@/lib/reading/access";
import { grantEbook, grantEbookBundle } from "@/lib/ebooks/access";
import { grantCircle, upgradeCircle } from "@/lib/circle/access";
import { circleTierLabel, isCircleTier, tierHasLibrary, type CircleTier } from "@dkcn/content";
import { verifyTransaction, type VerifiedTransaction } from "./flutterwave";
import { processTransaction } from "./record";
import { formatKwacha } from "./designations";

/** Checkout references for orders start with this; gifts use a bare id. */
export const ORDER_REF_PREFIX = "ord_";

export type OrderRow = {
  id: string;
  user_id: string;
  email: string;
  name: string | null;
  product: "library_subscription" | "ebook" | "ebook_bundle" | "circle_membership" | "circle_upgrade";
  /** City Builders' Circle category, for membership and upgrade orders. */
  tier: CircleTier | null;
  label: string;
  /** Subscription length; null for an ebook. */
  months: number | null;
  /** Pass length in days (the 7-day pass); null otherwise. */
  days: number | null;
  /** The book bought, for an ebook order; the bundle, for an ebook bundle order. */
  book_slug: string | null;
  /** The books in an ebook bundle, as they were when the order was placed. */
  bundle_books?: Array<{ slug: string; title: string }> | null;
  amount: number;
  status: "pending" | "successful" | "failed" | "cancelled";
  paid_at: string | null;
  created_at: string;
};

const isUuid = (s: string) => /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(s);
export const orderIdFromRef = (ref: string | undefined | null) => {
  const id = ref?.startsWith(ORDER_REF_PREFIX) ? ref.slice(ORDER_REF_PREFIX.length) : "";
  return isUuid(id) ? id : null;
};

/** Webhook entry point: send each confirmed payment to orders or gifts. */
export async function processPayment(transactionId: number | string): Promise<void> {
  let tx: VerifiedTransaction;
  try {
    tx = await verifyTransaction(transactionId);
  } catch (error) {
    console.error("[payments] verify failed", error);
    return;
  }
  if (tx.tx_ref?.startsWith(ORDER_REF_PREFIX)) await processOrder(tx);
  else await processTransaction(transactionId);
}

/** Verify a transaction and record it if it belongs to an order (thank-you page). */
export async function processOrderTransaction(transactionId: number | string): Promise<OrderRow | null> {
  try {
    const tx = await verifyTransaction(transactionId);
    return tx.tx_ref?.startsWith(ORDER_REF_PREFIX) ? processOrder(tx) : null;
  } catch (error) {
    console.error("[orders] verify failed", error);
    return null;
  }
}

/**
 * Record a verified transaction against its order and grant access. Amount,
 * currency and status come from Flutterwave's verify endpoint, never from the
 * browser. Safe to call more than once for the same payment.
 */
async function processOrder(tx: VerifiedTransaction): Promise<OrderRow | null> {
  const db = getAdminClient();
  const id = orderIdFromRef(tx.tx_ref);
  if (!db || !id) return null;
  const { data: order } = await db.from("orders").select("*").eq("id", id).maybeSingle<OrderRow>();
  if (!order) {
    console.warn(`[orders] no order for ${tx.tx_ref}`);
    return null;
  }

  if (tx.status !== "successful") {
    if (tx.status === "failed" && order.status === "pending") {
      await db.from("orders").update({ status: "failed", flw_transaction_id: tx.id, flw_ref: tx.flw_ref }).eq("id", id).eq("status", "pending");
      return { ...order, status: "failed" };
    }
    return order;
  }
  if (tx.currency !== "ZMW" || Number(tx.amount) < Number(order.amount)) {
    console.error(`[orders] mismatch for ${id}: ${tx.currency} ${tx.amount} vs ZMW ${order.amount}`);
    return order;
  }

  const { data: updated } = await db
    .from("orders")
    .update({
      status: "successful",
      paid_at: new Date().toISOString(),
      flw_transaction_id: tx.id,
      flw_ref: tx.flw_ref,
      payment_type: tx.payment_type,
      amount_charged: tx.charged_amount,
    })
    .eq("id", id)
    .neq("status", "successful")
    .select("*")
    .maybeSingle<OrderRow>();

  // Granting is idempotent, so a repeat call still makes sure access exists.
  const paid = updated ?? order;
  if (paid.product === "ebook") await grantEbook(paid);
  else if (paid.product === "ebook_bundle") await grantEbookBundle({ ...paid, bundle_books: paid.bundle_books ?? null });
  else if (paid.product === "circle_membership") await grantCircle(paid);
  else if (paid.product === "circle_upgrade") {
    if (isCircleTier(paid.tier)) await upgradeCircle({ userId: paid.user_id, target: paid.tier, orderId: paid.id });
  }
  else if (paid.months || paid.days) await grantAccess(paid);
  if (!updated) return { ...order, status: "successful" };
  await sendConfirmation(updated);
  return updated;
}

async function sendConfirmation(order: OrderRow) {
  if (order.product === "ebook") return sendEbookConfirmation(order);
  if (order.product === "ebook_bundle") return sendBundleConfirmation(order);
  if (order.product === "circle_membership" || order.product === "circle_upgrade") return sendCircleConfirmation(order);
  const { data: access } = (await getAdminClient()
    ?.from("reading_access")
    .select("ends_at")
    .eq("order_id", order.id)
    .maybeSingle()) ?? { data: null };
  const until = access?.ends_at ? new Date(access.ends_at).toLocaleDateString("en-GB", { dateStyle: "long", timeZone: "Africa/Lusaka" }) : null;
  const what = `Your library ${order.days ? "pass" : "subscription"} (${esc(order.label)}) is active${until ? ` until <strong>${esc(until)}</strong>` : ""}. Every ebook in the library is now open to you online.`;
  await sendEmail({
    to: order.email,
    subject: order.days ? "Your DKCN library pass is active" : "Your DKCN library subscription is active",
    html: layout(
      "Thank you",
      `<p>${order.name ? `Dear ${esc(order.name.split(" ")[0])},` : "Dear reader,"}</p>
       <p>We have received your payment of <strong>${esc(formatKwacha(Number(order.amount)))}</strong>. ${what}</p>
       ${button(`${siteUrl}/read/volumes`, "Start reading")}
       <p style="font-size:13px;color:#4F4F4F">Reference ${esc(order.id.slice(0, 8).toUpperCase())}. Sign in with this email address to read. Questions? Reply to this email or visit ${esc(siteUrl)}/contact.</p>`,
    ),
    text: `We have received your payment of ${formatKwacha(Number(order.amount))}. ${order.label}${until ? ` — active until ${until}` : ""}.\n\nStart reading: ${siteUrl}/read/volumes`,
  });
}

async function sendEbookConfirmation(order: OrderRow) {
  const title = order.label.replace(/^Ebook:\s*/, "");
  await sendEmail({
    to: order.email,
    subject: `Your ebook: ${title}`,
    html: layout(
      "Thank you",
      `<p>${order.name ? `Dear ${esc(order.name.split(" ")[0])},` : "Dear reader,"}</p>
       <p>We have received your payment of <strong>${esc(formatKwacha(Number(order.amount)))}</strong> for the ebook <strong>${esc(title)}</strong>.</p>
       <p>Download it from your account as an EPUB, which opens on any phone, tablet or e-reader. Your copy carries your name and is for your personal use. The book is also open to you in the online reader.</p>
       ${button(`${siteUrl}/account#ebooks`, "Download your ebook")}
       <p style="font-size:13px;color:#4F4F4F">Reference ${esc(order.id.slice(0, 8).toUpperCase())}. Sign in with this email address to download. Questions? Reply to this email or visit ${esc(siteUrl)}/contact.</p>`,
    ),
    text: `We have received your payment of ${formatKwacha(Number(order.amount))} for the ebook ${title}.\n\nDownload it from your account: ${siteUrl}/account#ebooks`,
  });
}

async function sendBundleConfirmation(order: OrderRow) {
  const title = order.label.replace(/^Ebook bundle:\s*/, "");
  const books = order.bundle_books ?? [];
  await sendEmail({
    to: order.email,
    subject: `Your ebooks: ${title}`,
    html: layout(
      "Thank you",
      `<p>${order.name ? `Dear ${esc(order.name.split(" ")[0])},` : "Dear reader,"}</p>
       <p>We have received your payment of <strong>${esc(formatKwacha(Number(order.amount)))}</strong> for the ebook bundle <strong>${esc(title)}</strong>.</p>
       ${books.length ? `<p>These books are now yours:</p><ul>${books.map((b) => `<li>${esc(b.title)}</li>`).join("")}</ul>` : ""}
       <p>Download each one from your account as an EPUB, which opens on any phone, tablet or e-reader. Your copies carry your name and are for your personal use. The books are also open to you in the online reader.</p>
       ${button(`${siteUrl}/account#ebooks`, "Download your ebooks")}
       <p style="font-size:13px;color:#4F4F4F">Reference ${esc(order.id.slice(0, 8).toUpperCase())}. Sign in with this email address to download. Questions? Reply to this email or visit ${esc(siteUrl)}/contact.</p>`,
    ),
    text: `We have received your payment of ${formatKwacha(Number(order.amount))} for the ebook bundle ${title}.${books.length ? `\n\nYour books: ${books.map((b) => b.title).join(", ")}.` : ""}\n\nDownload them from your account: ${siteUrl}/account#ebooks`,
  });
}

async function sendCircleConfirmation(order: OrderRow) {
  const db = getAdminClient();
  const upgrade = order.product === "circle_upgrade";
  const { data: period } = (await db
    ?.from("circle_periods")
    .select("ends_at")
    .eq(upgrade ? "upgrade_order_id" : "order_id", order.id)
    .order("ends_at", { ascending: false })
    .limit(1)
    .maybeSingle()) ?? { data: null };
  const until = period?.ends_at ? new Date(period.ends_at).toLocaleDateString("en-GB", { dateStyle: "long", timeZone: "Africa/Lusaka" }) : null;
  const tierKey: CircleTier = isCircleTier(order.tier) ? order.tier : "general";
  const tier = circleTierLabel(tierKey);
  const library = tierHasLibrary(tierKey)
    ? " Your membership also opens every ebook in the DKCN library."
    : " Your membership also opens the library books chosen for Associate members (listed in the members' area).";
  const what = upgrade
    ? `You are now a <strong>${tier}</strong> member${until ? ` until <strong>${esc(until)}</strong>` : ""}. ${
        tierKey === "premium"
          ? "The whole DKCN library and the Premium opportunities in the members' area (investment, financing, tenders and contracts, partnerships and mentoring) are open to you."
          : "The whole DKCN library and the members' discounts on conferences and seminars are open to you."
      }`
    : `Your <strong>${tier}</strong> membership of City Builders' Circle is active${until ? ` until <strong>${esc(until)}</strong>` : ""}. The members' area has the training and learning materials, the monthly meetings${
        tierKey === "associate" ? "" : ", conferences and seminars with members' discounts"
      }, the member directory and the WhatsApp community${tierKey === "premium" ? ", and the Premium opportunities: investment, financing, tenders and contracts, partnerships and mentoring" : ""}.${library}`;
  await sendEmail({
    to: order.email,
    subject: upgrade ? `You're now a ${tier} member of City Builders' Circle` : `Welcome to City Builders' Circle (${tier})`,
    html: layout(
      upgrade ? `Welcome to ${tier}` : "Welcome to the Circle",
      `<p>${order.name ? `Dear ${esc(order.name.split(" ")[0])},` : "Dear member,"}</p>
       <p>We have received your payment of <strong>${esc(formatKwacha(Number(order.amount)))}</strong>. ${what}</p>
       ${button(`${siteUrl}/city-builders/members`, "Go to the members' area")}
       <p style="font-size:13px;color:#4F4F4F">Reference ${esc(order.id.slice(0, 8).toUpperCase())}. Sign in with this email address. Questions? Reply to this email or visit ${esc(siteUrl)}/contact.</p>`,
    ),
    text: `We have received your payment of ${formatKwacha(Number(order.amount))}. ${upgrade ? `You are now a ${tier} member` : `Your ${tier} membership is active`}${until ? ` until ${until}` : ""}.\n\nMembers' area: ${siteUrl}/city-builders/members`,
  });
}
