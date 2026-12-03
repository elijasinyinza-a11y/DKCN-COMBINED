import { NextResponse, type NextRequest } from "next/server";
import { getAdminClient } from "@/lib/supabase/admin";
import { button, esc, layout, sendEmail, siteUrl } from "@/lib/email";
import { formatKwacha } from "@/lib/payments/designations";
import { oneMonthAfter } from "@/lib/payments/record";

/**
 * Daily (vercel.json): email mobile money partners whose monthly gift is due
 * a one-tap link to give again. Vercel calls it with "Bearer CRON_SECRET".
 */
export async function GET(request: NextRequest) {
  const secret = process.env.CRON_SECRET;
  if (!secret || request.headers.get("authorization") !== `Bearer ${secret}`) {
    return NextResponse.json({ ok: false }, { status: 401 });
  }
  const db = getAdminClient();
  if (!db) return NextResponse.json({ ok: true, sent: 0, note: "database not configured" });

  const today = new Date().toLocaleDateString("en-CA", { timeZone: "Africa/Lusaka" });
  const { data: due, error } = await db
    .from("partnerships")
    .select("id, email, name, amount, designation_label, pay_token, next_reminder_on")
    .eq("status", "active")
    .eq("method", "mobile_money")
    .lte("next_reminder_on", today)
    .limit(200);
  if (error) return NextResponse.json({ ok: false, error: error.message }, { status: 500 });

  let sent = 0;
  for (const p of due ?? []) {
    const link = `${siteUrl}/partner/give/renew/${p.pay_token}`;
    const amount = formatKwacha(Number(p.amount));
    const ok = await sendEmail({
      to: p.email,
      subject: `Your monthly partnership gift of ${amount}`,
      html: layout(
        "Your monthly partnership gift",
        `<p>${p.name ? `Dear ${esc(p.name.split(" ")[0])},` : "Dear partner,"}</p>
         <p>Thank you for standing with Divine Keys Christian Network. Your monthly gift of <strong>${esc(amount)}</strong> for ${esc(p.designation_label)} is due.</p>
         ${button(link, `Give ${amount} now`)}
         <p style="font-size:13px;color:#6b6257">To change or stop your partnership, sign in at ${esc(siteUrl)}/account or reply to this email.</p>`,
      ),
      text: `Your monthly DKCN partnership gift of ${amount} for ${p.designation_label} is due. Give now: ${link}\n\nTo change or stop your partnership, sign in at ${siteUrl}/account or reply to this email.`,
    });
    // Move to next month either way, so nobody gets a reminder every day.
    await db
      .from("partnerships")
      .update({ next_reminder_on: oneMonthAfter(new Date(`${p.next_reminder_on}T12:00:00Z`)) })
      .eq("id", p.id);
    if (ok) sent++;
  }
  return NextResponse.json({ ok: true, due: due?.length ?? 0, sent });
}
