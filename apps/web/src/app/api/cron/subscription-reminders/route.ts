import { NextResponse, type NextRequest } from "next/server";
import { getAdminClient } from "@/lib/supabase/admin";
import { button, esc, layout, sendEmail, siteUrl } from "@/lib/email";

/**
 * Daily (vercel.json). Library subscriptions: email readers whose access ends
 * within a week, once per period, unless they've already paid for the next
 * period. 7-day passes (shorter than two weeks) get no "ends soon" email —
 * they'd get it the day they buy — but one "your pass has ended" email after
 * they end, unless a later period follows. City Builders' Circle memberships
 * get an "ends soon" email a week before they end. Vercel calls it with "Bearer CRON_SECRET".
 */
const DAY = 24 * 60 * 60 * 1000;
const SHORT = 14 * DAY;

export async function GET(request: NextRequest) {
  const secret = process.env.CRON_SECRET;
  if (!secret || request.headers.get("authorization") !== `Bearer ${secret}`) {
    return NextResponse.json({ ok: false }, { status: 401 });
  }
  const db = getAdminClient();
  if (!db) return NextResponse.json({ ok: true, sent: 0, note: "database not configured" });

  const now = new Date();
  const inAWeek = new Date(now.getTime() + 7 * DAY);
  const threeDaysAgo = new Date(now.getTime() - 3 * DAY);
  const { data: candidates, error } = await db
    .from("reading_access")
    .select("id, user_id, starts_at, ends_at")
    .is("reminded_at", null)
    .gt("ends_at", threeDaysAgo.toISOString())
    .lte("ends_at", inAWeek.toISOString())
    .limit(200);
  if (error) return NextResponse.json({ ok: false, error: error.message }, { status: 500 });

  let sent = 0;
  for (const period of candidates ?? []) {
    const ends = new Date(period.ends_at);
    const isPass = ends.getTime() - new Date(period.starts_at).getTime() < SHORT;
    // Subscriptions: remind before the end. Passes: tell them after it ends.
    if (isPass ? ends > now : ends <= now) continue;

    // Renewed already? A later period starts when this one ends.
    const { count } = await db
      .from("reading_access")
      .select("id", { count: "exact", head: true })
      .eq("user_id", period.user_id)
      .gt("ends_at", period.ends_at);
    // A General or Premium City Builders' Circle membership running past this date includes the library.
    const { count: circle } = await db
      .from("circle_periods")
      .select("id", { count: "exact", head: true })
      .eq("user_id", period.user_id)
      .in("tier", ["general", "premium"])
      .lte("starts_at", period.ends_at)
      .gt("ends_at", period.ends_at);
    if (!count && !circle) {
      const { data: user } = await db.auth.admin.getUserById(period.user_id);
      const email = user?.user?.email;
      const { data: profile } = await db.from("profiles").select("full_name").eq("id", period.user_id).maybeSingle();
      const greeting = profile?.full_name ? `Dear ${esc(profile.full_name.split(" ")[0])},` : "Dear reader,";
      const until = ends.toLocaleDateString("en-GB", { dateStyle: "long", timeZone: "Africa/Lusaka" });
      const free = `<p style="font-size:13px;color:#4F4F4F">The daily key, the featured book, and the introduction and chapter 1 of every book stay free.</p>`;
      if (email) {
        const ok = isPass
          ? await sendEmail({
              to: email,
              subject: "Your DKCN library pass has ended",
              html: layout(
                "Your pass has ended",
                `<p>${greeting}</p>
                 <p>Your 7-day library pass ended on <strong>${esc(until)}</strong>. We hope you enjoyed your reading. To carry on where you left off, get another pass or a subscription.</p>
                 ${button(`${siteUrl}/subscribe`, "See the plans")}
                 ${free}`,
              ),
              text: `Your DKCN 7-day library pass ended on ${until}. See the plans: ${siteUrl}/subscribe`,
            })
          : await sendEmail({
              to: email,
              subject: "Your DKCN library subscription ends soon",
              html: layout(
                "Your subscription ends soon",
                `<p>${greeting}</p>
                 <p>Your library subscription ends on <strong>${esc(until)}</strong>. Renew now to keep reading every ebook in the library without a break. Any time left is kept: the new period starts when this one ends.</p>
                 ${button(`${siteUrl}/subscribe`, "Renew my subscription")}
                 ${free}`,
              ),
              text: `Your DKCN library subscription ends on ${until}. Renew: ${siteUrl}/subscribe`,
            });
        if (ok) sent++;
      }
    }
    // Mark either way so nobody gets the email every day.
    await db.from("reading_access").update({ reminded_at: now.toISOString() }).eq("id", period.id);
  }
  sent += await circleReminders(db, now, inAWeek);
  return NextResponse.json({ ok: true, sent });
}

/**
 * City Builders' Circle: email members whose membership ends within a week,
 * once per period, unless they've already paid for the next one.
 */
async function circleReminders(db: NonNullable<ReturnType<typeof getAdminClient>>, now: Date, inAWeek: Date): Promise<number> {
  const { data: candidates, error } = await db
    .from("circle_periods")
    .select("id, user_id, ends_at, tier")
    .is("reminded_at", null)
    .gt("ends_at", now.toISOString())
    .lte("ends_at", inAWeek.toISOString())
    .limit(200);
  if (error) {
    console.error("[cron] circle reminders failed", error.message);
    return 0;
  }
  let sent = 0;
  for (const period of candidates ?? []) {
    const { count } = await db
      .from("circle_periods")
      .select("id", { count: "exact", head: true })
      .eq("user_id", period.user_id)
      .gt("ends_at", period.ends_at);
    if (!count) {
      const { data: user } = await db.auth.admin.getUserById(period.user_id);
      const email = user?.user?.email;
      const { data: member } = await db.from("circle_members").select("full_name").eq("user_id", period.user_id).maybeSingle();
      const greeting = member?.full_name ? `Dear ${esc(member.full_name.split(" ")[0])},` : "Dear member,";
      const until = new Date(period.ends_at).toLocaleDateString("en-GB", { dateStyle: "long", timeZone: "Africa/Lusaka" });
      if (email) {
        const ok = await sendEmail({
          to: email,
          subject: "Your City Builders' Circle membership ends soon",
          html: layout(
            "Your membership ends soon",
            `<p>${greeting}</p>
             <p>Your City Builders' Circle membership ends on <strong>${esc(until)}</strong>. Renew now to keep the training, the meetings, the member directory and ${period.tier === "associate" ? "your library books" : "the library"} without a break. Any time left is kept: the new period starts when this one ends.</p>
             ${button(`${siteUrl}/city-builders/join`, "Renew my membership")}`,
          ),
          text: `Your City Builders' Circle membership ends on ${until}. Renew: ${siteUrl}/city-builders/join`,
        });
        if (ok) sent++;
      }
    }
    await db.from("circle_periods").update({ reminded_at: now.toISOString() }).eq("id", period.id);
  }
  return sent;
}
