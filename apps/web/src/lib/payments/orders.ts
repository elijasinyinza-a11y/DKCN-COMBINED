import "server-only";
import { getAdminClient } from "@/lib/supabase/admin";
import { esc, layout, sendEmail, siteUrl, button } from "@/lib/email";
import { grantAccess } from "@/lib/reading/access";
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
  product: "library_subscription";
  label: string;
  months: number;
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
  await grantAccess(updated ?? order);
  if (!updated) return { ...order, status: "successful" };
  await sendConfirmation(updated);
  return updated;
}

async function sendConfirmation(order: OrderRow) {
  const { data: access } = (await getAdminClient()
    ?.from("reading_access")
    .select("ends_at")
    .eq("order_id", order.id)
    .maybeSingle()) ?? { data: null };
  const until = access?.ends_at ? new Date(access.ends_at).toLocaleDateString("en-GB", { dateStyle: "long", timeZone: "Africa/Lusaka" }) : null;
  const what = `Your library subscription (${esc(order.label)}) is active${until ? ` until <strong>${esc(until)}</strong>` : ""}. Every ebook in the library is now open to you online.`;
  await sendEmail({
    to: order.email,
    subject: "Your DKCN library subscription is active",
    html: layout(
      "Thank you",
      `<p>${order.name ? `Dear ${esc(order.name.split(" ")[0])},` : "Dear reader,"}</p>
       <p>We have received your payment of <strong>${esc(formatKwacha(Number(order.amount)))}</strong>. ${what}</p>
       ${button(`${siteUrl}/read/volumes`, "Start reading")}
       <p style="font-size:13px;color:#6b6257">Reference ${esc(order.id.slice(0, 8).toUpperCase())}. Sign in with this email address to read. Questions? Reply to this email or visit ${esc(siteUrl)}/contact.</p>`,
    ),
    text: `We have received your payment of ${formatKwacha(Number(order.amount))}. ${order.label}${until ? ` — active until ${until}` : ""}.\n\nStart reading: ${siteUrl}/read/volumes`,
  });
}
