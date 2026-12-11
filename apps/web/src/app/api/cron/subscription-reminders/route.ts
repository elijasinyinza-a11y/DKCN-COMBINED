import { NextResponse, type NextRequest } from "next/server";
import { getAdminClient } from "@/lib/supabase/admin";
import { button, esc, layout, sendEmail, siteUrl } from "@/lib/email";

/**
 * Daily (vercel.json): email readers whose library subscription ends within a
 * week, once per period, unless they've already paid for the next period.
 * Vercel calls it with "Bearer CRON_SECRET".
 */
export async function GET(request: NextRequest) {
  const secret = process.env.CRON_SECRET;
  if (!secret || request.headers.get("authorization") !== `Bearer ${secret}`) {
    return NextResponse.json({ ok: false }, { status: 401 });
  }
  const db = getAdminClient();
  if (!db) return NextResponse.json({ ok: true, sent: 0, note: "database not configured" });

  const now = new Date();
  const inAWeek = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);
  const { data: ending, error } = await db
    .from("reading_access")
    .select("id, user_id, ends_at")
    .is("reminded_at", null)
    .gt("ends_at", now.toISOString())
    .lte("ends_at", inAWeek.toISOString())
    .limit(200);
  if (error) return NextResponse.json({ ok: false, error: error.message }, { status: 500 });

  let sent = 0;
  for (const period of ending ?? []) {
    // Renewed already? A later period starts when this one ends.
    const { count } = await db
      .from("reading_access")
      .select("id", { count: "exact", head: true })
      .eq("user_id", period.user_id)
      .gt("ends_at", period.ends_at);
    if (!count) {
      const { data: user } = await db.auth.admin.getUserById(period.user_id);
      const email = user?.user?.email;
      const { data: profile } = await db.from("profiles").select("full_name").eq("id", period.user_id).maybeSingle();
      const until = new Date(period.ends_at).toLocaleDateString("en-GB", { dateStyle: "long", timeZone: "Africa/Lusaka" });
      if (email) {
        const ok = await sendEmail({
          to: email,
          subject: "Your DKCN library subscription ends soon",
          html: layout(
            "Your subscription ends soon",
            `<p>${profile?.full_name ? `Dear ${esc(profile.full_name.split(" ")[0])},` : "Dear reader,"}</p>
             <p>Your library subscription ends on <strong>${esc(until)}</strong>. Renew now to keep reading every ebook in the library without a break. Any time left is kept: the new period starts when this one ends.</p>
             ${button(`${siteUrl}/subscribe`, "Renew my subscription")}
             <p style="font-size:13px;color:#6b6257">The daily key, the featured book, and the introduction and chapter 1 of every book stay free.</p>`,
          ),
          text: `Your DKCN library subscription ends on ${until}. Renew: ${siteUrl}/subscribe`,
        });
        if (ok) sent++;
      }
    }
    // Mark either way so nobody gets the email every day.
    await db.from("reading_access").update({ reminded_at: now.toISOString() }).eq("id", period.id);
  }
  return NextResponse.json({ ok: true, sent });
}
