import "server-only";
import { getAdminClient } from "@/lib/supabase/admin";
import { esc, layout, sendEmail, siteUrl, button } from "@/lib/email";
import { verifyTransaction, type VerifiedTransaction } from "./flutterwave";
import { formatKwacha } from "./designations";

export type GiftRow = {
  id: string;
  user_id: string | null;
  partnership_id: string | null;
  email: string;
  name: string | null;
  amount: number;
  designation_label: string;
  kind: "one_time" | "monthly_first" | "monthly_renewal" | "monthly_reminder";
  status: "pending" | "successful" | "failed" | "cancelled";
  payment_type: string | null;
  flw_transaction_id: number | null;
  paid_at: string | null;
  created_at: string;
};

const isUuid = (s: string) => /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(s);

/** One month after `from`, as a date in Zambia time (YYYY-MM-DD). */
export function oneMonthAfter(from: Date): string {
  const d = new Date(from);
  d.setUTCMonth(d.getUTCMonth() + 1);
  return d.toLocaleDateString("en-CA", { timeZone: "Africa/Lusaka" });
}

/**
 * Record the outcome of a Flutterwave transaction. Called from the webhook and
 * from the thank-you page; safe to call more than once for the same payment.
 * The amount, currency and status come from Flutterwave's verify endpoint,
 * never from the browser or the webhook body.
 */
export async function processTransaction(transactionId: number | string): Promise<GiftRow | null> {
  const db = getAdminClient();
  if (!db) return null;

  let tx: VerifiedTransaction;
  try {
    tx = await verifyTransaction(transactionId);
  } catch (error) {
    console.error("[payments] verify failed", error);
    return null;
  }

  const giftId = isUuid(tx.tx_ref) ? tx.tx_ref : null;
  const { data: gift } = giftId
    ? await db.from("gifts").select("*").eq("id", giftId).maybeSingle<GiftRow & { amount: string }>()
    : { data: null };

  // A different successful transaction carrying an already-paid gift's reference
  // is a later monthly charge, so it's recorded as a new gift.
  if (!gift || (gift.status === "successful" && gift.flw_transaction_id && Number(gift.flw_transaction_id) !== Number(tx.id))) {
    return recordRenewal(tx);
  }

  if (tx.status !== "successful") {
    if (tx.status === "failed" && gift.status === "pending") {
      await db.from("gifts").update({ status: "failed", flw_transaction_id: tx.id, flw_ref: tx.flw_ref }).eq("id", gift.id).eq("status", "pending");
    }
    return { ...gift, amount: Number(gift.amount), status: tx.status === "failed" ? "failed" : gift.status };
  }

  if (tx.currency !== "ZMW" || Number(tx.amount) < Number(gift.amount)) {
    console.error(`[payments] mismatch for gift ${gift.id}: ${tx.currency} ${tx.amount} vs ZMW ${gift.amount}`);
    return { ...gift, amount: Number(gift.amount) };
  }

  // Only the first caller to mark the gift successful sends the receipt.
  const paidAt = new Date();
  const { data: updated } = await db
    .from("gifts")
    .update({
      status: "successful",
      paid_at: paidAt.toISOString(),
      flw_transaction_id: tx.id,
      flw_ref: tx.flw_ref,
      payment_type: tx.payment_type,
      amount_charged: tx.charged_amount,
    })
    .eq("id", gift.id)
    .neq("status", "successful")
    .select("*")
    .maybeSingle<GiftRow>();

  if (!updated) {
    const { data: current } = await db.from("gifts").select("*").eq("id", gift.id).single<GiftRow>();
    return current ? { ...current, amount: Number(current.amount) } : null;
  }

  if (updated.partnership_id) {
    const { data: p } = await db.from("partnerships").select("method, status").eq("id", updated.partnership_id).single();
    if (p) {
      await db
        .from("partnerships")
        .update({
          status: p.status === "cancelled" ? "cancelled" : "active",
          ...(p.status === "pending" ? { started_at: paidAt.toISOString() } : {}),
          ...(p.method === "mobile_money" ? { next_reminder_on: oneMonthAfter(paidAt) } : {}),
        })
        .eq("id", updated.partnership_id);
    }
  }

  await sendReceipt({ ...updated, amount: Number(updated.amount) });
  return { ...updated, amount: Number(updated.amount) };
}

/**
 * A monthly card charge made by Flutterwave on its own (not started on our
 * site) has a reference we didn't create. Match it to the active card
 * partnership by plan, or by email and amount, and record it as a new gift.
 */
async function recordRenewal(tx: VerifiedTransaction): Promise<GiftRow | null> {
  const db = getAdminClient();
  if (!db || tx.status !== "successful" || tx.currency !== "ZMW") return null;
  const planId = tx.plan ?? tx.payment_plan ?? null;

  let query = db.from("partnerships").select("*").eq("status", "active").eq("method", "card").ilike("email", tx.customer.email);
  if (planId) query = query.eq("flw_plan_id", planId);
  else query = query.lte("amount", tx.amount);
  const { data: partnerships } = await query.order("created_at", { ascending: false }).limit(1);
  const p = partnerships?.[0];
  if (!p) {
    console.warn(`[payments] unmatched successful transaction ${tx.id} (${tx.tx_ref})`);
    return null;
  }

  const { data: gift, error } = await db
    .from("gifts")
    .insert({
      user_id: p.user_id,
      partnership_id: p.id,
      email: p.email,
      name: p.name,
      phone: p.phone,
      amount: tx.amount,
      designation: p.designation,
      designation_label: p.designation_label,
      kind: "monthly_renewal",
      status: "successful",
      payment_type: tx.payment_type,
      flw_transaction_id: tx.id,
      flw_ref: tx.flw_ref,
      amount_charged: tx.charged_amount,
      paid_at: new Date().toISOString(),
    })
    .select("*")
    .single<GiftRow>();
  if (error) {
    // 23505 = already recorded (the unique transaction id): nothing to do.
    if (error.code !== "23505") console.error("[payments] renewal insert failed", error.message);
    return null;
  }
  await sendReceipt({ ...gift, amount: Number(gift.amount) });
  return gift;
}

const methodLabel = (t: string | null) =>
  !t ? "" : t.includes("mobile") ? "Mobile money" : t.includes("card") ? "Card" : t.replace(/[_-]/g, " ");

async function sendReceipt(gift: GiftRow) {
  const db = getAdminClient();
  const date = new Date(gift.paid_at ?? Date.now()).toLocaleDateString("en-GB", { dateStyle: "long", timeZone: "Africa/Lusaka" });
  const monthly = gift.kind !== "one_time";
  const rows = [
    ["Amount", formatKwacha(gift.amount)],
    ["Given to", gift.designation_label],
    ["Date", date],
    ["Payment", methodLabel(gift.payment_type)],
    ["Reference", gift.id.slice(0, 8).toUpperCase()],
  ].filter(([, v]) => v);
  const table = `<table style="width:100%;border-collapse:collapse;margin:16px 0">${rows
    .map(([k, v]) => `<tr><td style="padding:8px 0;color:#6b6257;border-bottom:1px solid #eee">${esc(k)}</td><td style="padding:8px 0;text-align:right;font-weight:600;border-bottom:1px solid #eee">${esc(v)}</td></tr>`)
    .join("")}</table>`;
  const monthlyNote =
    gift.kind === "monthly_first" || gift.kind === "monthly_renewal"
      ? "<p>Thank you for partnering with us every month. You can see your giving and manage your partnership from your account.</p>"
      : "";
  const sent = await sendEmail({
    to: gift.email,
    subject: `Thank you for your gift of ${formatKwacha(gift.amount)}`,
    html: layout(
      monthly ? "Thank you, partner" : "Thank you for your gift",
      `<p>${gift.name ? `Dear ${esc(gift.name.split(" ")[0])},` : "Dear friend,"}</p>
       <p>We have received your gift to Divine Keys Christian Network. Thank you for helping carry the message further.</p>
       ${table}${monthlyNote}${button(`${siteUrl}/account`, "View my giving")}
       <p style="font-size:13px;color:#6b6257">Please keep this email as your receipt. Questions? Reply to this email or visit ${esc(siteUrl)}/contact.</p>`,
    ),
    text: `Thank you for your gift to Divine Keys Christian Network.\n\n${rows.map(([k, v]) => `${k}: ${v}`).join("\n")}\n\nView your giving: ${siteUrl}/account`,
  });
  if (sent && db) await db.from("gifts").update({ receipt_sent_at: new Date().toISOString() }).eq("id", gift.id);
}
