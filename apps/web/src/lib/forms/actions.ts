"use server";

import { createClient as createSanityClient } from "@sanity/client";
import type { SupabaseClient } from "@supabase/supabase-js";
import { sanityConfig, isSanityConfigured } from "@dkcn/content";
import { getAdminClient } from "@/lib/supabase/admin";
import { button, esc, isEmailConfigured, layout, prayerInbox, sendEmail, siteUrl, teamInbox } from "@/lib/email";
import { isBot, isRateLimited, passesTurnstile, visitorHash } from "@/lib/spam";

export type FormResult = { ok?: boolean; error?: string; message?: string; fields?: Record<string, string> };

const str = (fd: FormData, key: string, max: number) => String(fd.get(key) ?? "").trim().slice(0, max);
const isEmail = (s: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s);
const notReady: FormResult = { error: "This form isn't connected yet. Please try again soon." };
const tooMany: FormResult = { error: "You've sent several messages in a short time. Please try again in an hour." };
const checkFailed: FormResult = { error: "Please complete the check above and send again." };
const failed: FormResult = { error: "Something went wrong and your message wasn't sent. Please try again." };

/** Shared checks for every public form. Returns an error result, or the database and visitor hash. */
type Guard = { stop: FormResult; db?: undefined; ipHash?: undefined } | { stop?: undefined; db: SupabaseClient; ipHash: string };

async function guard(fd: FormData, table: string, max = 5): Promise<Guard> {
  const db = getAdminClient();
  if (!db) return { stop: notReady };
  if (isBot(fd)) return { stop: { ok: true, message: "Thank you." } }; // quietly accept and drop
  if (!(await passesTurnstile(fd))) return { stop: checkFailed };
  const ipHash = await visitorHash();
  if (await isRateLimited(db, table, ipHash, max)) return { stop: tooMany };
  return { db, ipHash };
}

const row = (label: string, value: string) =>
  value ? `<p style="margin:0 0 8px"><strong>${esc(label)}:</strong> ${esc(value)}</p>` : "";
const block = (text: string) => `<p style="white-space:pre-line;background:#FBF8F2;padding:16px;border-radius:8px">${esc(text)}</p>`;

// ---------- Prayer request ----------

export async function submitPrayerRequest(_: FormResult, fd: FormData): Promise<FormResult> {
  const fields = {
    name: str(fd, "name", 120),
    email: str(fd, "email", 254),
    phone: str(fd, "phone", 30),
    request: str(fd, "request", 5000),
  };
  const wantsContact = fd.get("wants_contact") === "on";
  const confidential = fd.get("share") !== "on";
  if (!fields.request) return { error: "Please write your prayer request.", fields };
  if (fields.email && !isEmail(fields.email)) return { error: "That email address doesn't look right.", fields };
  if (wantsContact && !fields.email && !fields.phone) return { error: "Add an email or phone number so we can reach you.", fields };

  const g = await guard(fd, "prayer_requests");
  if (g.stop) return { ...g.stop, fields: g.stop.ok ? undefined : fields };

  const { error } = await g.db.from("prayer_requests").insert({
    name: fields.name || null,
    email: fields.email || null,
    phone: fields.phone || null,
    request: fields.request,
    confidential,
    wants_contact: wantsContact,
    ip_hash: g.ipHash,
  });
  if (error) {
    console.error("[prayer] insert failed", error.message);
    return { ...failed, fields };
  }

  await sendEmail({
    to: prayerInbox,
    subject: `Prayer request${fields.name ? ` from ${fields.name}` : ""}`,
    replyTo: fields.email || undefined,
    html: layout(
      "New prayer request",
      row("Name", fields.name || "Not given") +
        row("Email", fields.email) +
        row("Phone", fields.phone) +
        row("Wants a call or message", wantsContact ? "Yes" : "No") +
        row("May be shared with the prayer team", confidential ? "No — keep confidential" : "Yes") +
        block(fields.request),
    ),
    text: `Prayer request\nName: ${fields.name || "Not given"}\nEmail: ${fields.email}\nPhone: ${fields.phone}\nWants contact: ${wantsContact ? "Yes" : "No"}\nShare with team: ${confidential ? "No" : "Yes"}\n\n${fields.request}`,
  });
  return { ok: true, message: "Thank you. Your prayer request has been received, and our team will be praying with you." };
}

// ---------- Contact ----------

export async function submitContactMessage(_: FormResult, fd: FormData): Promise<FormResult> {
  const fields = {
    name: str(fd, "name", 120),
    email: str(fd, "email", 254),
    phone: str(fd, "phone", 30),
    subject: str(fd, "subject", 200),
    message: str(fd, "message", 5000),
  };
  if (!fields.name) return { error: "Please enter your name.", fields };
  if (!isEmail(fields.email)) return { error: "Please enter a valid email address so we can reply.", fields };
  if (!fields.message) return { error: "Please write your message.", fields };

  const g = await guard(fd, "contact_messages");
  if (g.stop) return { ...g.stop, fields: g.stop.ok ? undefined : fields };

  const { error } = await g.db.from("contact_messages").insert({
    name: fields.name,
    email: fields.email,
    phone: fields.phone || null,
    subject: fields.subject || null,
    message: fields.message,
    ip_hash: g.ipHash,
  });
  if (error) {
    console.error("[contact] insert failed", error.message);
    return { ...failed, fields };
  }

  await sendEmail({
    to: teamInbox,
    subject: `Website message: ${fields.subject || `from ${fields.name}`}`,
    replyTo: fields.email,
    html: layout(
      "New message from the website",
      row("Name", fields.name) + row("Email", fields.email) + row("Phone", fields.phone) + row("Subject", fields.subject) + block(fields.message),
    ),
    text: `From: ${fields.name} <${fields.email}>\nPhone: ${fields.phone}\nSubject: ${fields.subject}\n\n${fields.message}`,
  });
  return { ok: true, message: "Thank you for getting in touch. We'll reply by email." };
}

// ---------- Newsletter (double opt-in) ----------

export async function subscribeNewsletter(_: FormResult, fd: FormData): Promise<FormResult> {
  const email = str(fd, "email", 254).toLowerCase();
  if (!isEmail(email)) return { error: "Please enter a valid email address.", fields: { email } };

  const g = await guard(fd, "newsletter_subscribers", 10);
  if (g.stop) return { ...g.stop, fields: g.stop.ok ? undefined : { email } };

  const { data: existing } = await g.db
    .from("newsletter_subscribers")
    .select("id, status, token")
    .ilike("email", email)
    .maybeSingle();

  if (existing?.status === "confirmed") return { ok: true, message: "You're already subscribed. Thank you!" };

  let token = existing?.token as string | undefined;
  if (existing) {
    await g.db.from("newsletter_subscribers").update({ status: "pending", unsubscribed_at: null }).eq("id", existing.id);
  } else {
    const { data, error } = await g.db
      .from("newsletter_subscribers")
      .insert({ email, source: str(fd, "source", 60) || "home", ip_hash: g.ipHash })
      .select("token")
      .single();
    if (error) {
      console.error("[newsletter] insert failed", error.message);
      return { ...failed, fields: { email } };
    }
    token = data.token;
  }

  const confirmUrl = `${siteUrl}/newsletter/confirm?token=${token}`;
  const sent = await sendEmail({
    to: email,
    subject: "Please confirm your DKCN subscription",
    html: layout(
      "Confirm your subscription",
      `<p>Thank you for signing up for news from Divine Keys Christian Network: new episodes, daily keys and mission updates.</p>
       <p>Please confirm that this is your email address:</p>${button(confirmUrl, "Confirm my subscription")}
       <p style="font-size:13px;color:#6b6257">If you didn't sign up, you can ignore this email and you won't hear from us.</p>`,
    ),
    text: `Thank you for signing up for news from DKCN. Confirm your subscription: ${confirmUrl}\n\nIf you didn't sign up, ignore this email.`,
  });
  return {
    ok: true,
    message: sent || isEmailConfigured ? "Almost done: check your inbox and tap the link to confirm." : "Thank you, you're on the list.",
  };
}

// ---------- Testimony ----------

export async function submitTestimony(_: FormResult, fd: FormData): Promise<FormResult> {
  const fields = {
    name: str(fd, "name", 120),
    email: str(fd, "email", 254),
    location: str(fd, "location", 120),
    text: str(fd, "text", 5000),
  };
  if (!fields.name) return { error: "Please enter your name.", fields };
  if (fields.email && !isEmail(fields.email)) return { error: "That email address doesn't look right.", fields };
  if (!fields.text) return { error: "Please write your testimony.", fields };
  if (fd.get("consent") !== "on") return { error: "Please tick the box to let us share your testimony.", fields };

  const g = await guard(fd, "testimony_submissions", 3);
  if (g.stop) return { ...g.stop, fields: g.stop.ok ? undefined : fields };

  // Add it to the Studio as an unapproved testimony, when a write token is set.
  let sanityId: string | null = null;
  const writeToken = process.env.SANITY_API_WRITE_TOKEN;
  if (isSanityConfigured && writeToken) {
    try {
      const client = createSanityClient({ ...sanityConfig, token: writeToken, useCdn: false });
      const doc = await client.create({
        _type: "testimony",
        name: fields.name,
        location: fields.location || undefined,
        text: fields.text,
        date: new Date().toLocaleDateString("en-CA", { timeZone: "Africa/Lusaka" }),
        approved: false,
        submittedEmail: fields.email || undefined,
      });
      sanityId = doc._id;
    } catch (error) {
      console.error("[testimony] Sanity create failed", error);
    }
  }

  const { error } = await g.db.from("testimony_submissions").insert({
    name: fields.name,
    email: fields.email || null,
    location: fields.location || null,
    text: fields.text,
    consent: true,
    sanity_id: sanityId,
    ip_hash: g.ipHash,
  });
  if (error) {
    console.error("[testimony] insert failed", error.message);
    if (!sanityId) return { ...failed, fields };
  }

  await sendEmail({
    to: teamInbox,
    subject: `New testimony from ${fields.name} — waiting for approval`,
    replyTo: fields.email || undefined,
    html: layout(
      "New testimony to review",
      row("Name", fields.name) +
        row("Location", fields.location) +
        row("Email", fields.email) +
        block(fields.text) +
        (sanityId
          ? `<p>It's in the Studio under Testimonies. Tick <em>Approved for the website</em> and publish to show it.</p>${button(`${siteUrl}/studio`, "Open the Studio")}`
          : "<p>Add it in the Studio under Testimonies if you'd like to publish it.</p>"),
    ),
    text: `New testimony from ${fields.name} (${fields.location})\n${fields.email}\n\n${fields.text}`,
  });
  return { ok: true, message: "Thank you for sharing what God has done. Our team will review your testimony before it appears on the site." };
}
