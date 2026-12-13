"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { circleTierLabel, isCircleTier, tierHasLibrary } from "@dkcn/content";
import { getOnlineBooks } from "@dkcn/content";
import { grantManualAccess } from "@/lib/reading/access";
import { grantManualCircle, upgradeCircle } from "@/lib/circle/access";
import { button, esc, layout, sendEmail, siteUrl } from "@/lib/email";
import { getAdminClient } from "@/lib/supabase/admin";
import { getTeamMember } from "@/lib/team";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** Mark a contact message as handled, or open it again. Team members only. */
export async function setMessageHandled(fd: FormData): Promise<void> {
  const member = await getTeamMember();
  const db = getAdminClient();
  const id = String(fd.get("id") ?? "");
  if (!member || !db || !UUID.test(id)) return;
  const handled = fd.get("handled") === "true";
  const { error } = await db.from("contact_messages").update({ handled }).eq("id", id);
  if (error) console.error("[team] update failed", error.message);
  revalidatePath("/account/team");
}

// ---------- Readers: library access, ebooks and downloads by hand ----------

const MONTHS = new Set([1, 3, 6, 12]);
const PASS_DAYS = 7;
const SLUG = /^[a-z0-9-]{1,200}$/;
const MAX_EXTRA_DOWNLOADS = 20;

function readersHref(email: string, result: Record<string, string>): string {
  const p = new URLSearchParams({ tab: "readers", email, ...result });
  return `/account/team?${p.toString()}`;
}

function cleanNote(v: FormDataEntryValue | null): string | null {
  const s = String(v ?? "").replace(/\s+/g, " ").trim().slice(0, 300);
  return s || null;
}

/** Check the reader again on the server (the form's email and account must match). */
async function readerFromForm(fd: FormData): Promise<{ id: string; email: string } | null> {
  const db = getAdminClient();
  const id = String(fd.get("user") ?? "");
  const email = String(fd.get("email") ?? "").trim();
  if (!db || !UUID.test(id) || !email) return null;
  const { data } = await db.rpc("find_reader", { p_email: email });
  const row = (data as { id: string; email: string }[] | null)?.[0];
  return row && row.id === id ? { id: row.id, email: row.email } : null;
}

/** Give a reader library access for 1, 3, 6 or 12 months (paid another way, or a gift). */
export async function grantLibraryAccess(fd: FormData): Promise<void> {
  const member = await getTeamMember();
  if (!member) return;
  const email = String(fd.get("email") ?? "").trim();
  const reader = await readerFromForm(fd);
  const length = String(fd.get("months") ?? "");
  const days = length === "7d" ? PASS_DAYS : undefined;
  const months = days ? undefined : Number(length);
  if (!reader || (!days && !MONTHS.has(months!))) redirect(readersHref(email, { error: "access" }));
  const ends = await grantManualAccess({ userId: reader.id, months, days, grantedBy: member.email, note: cleanNote(fd.get("note")) });
  revalidatePath("/account/team");
  redirect(readersHref(reader.email, ends ? { done: "access" } : { error: "access" }));
}

/** Give a reader an ebook: they can download it and it opens in the online reader. */
export async function grantEbookByHand(fd: FormData): Promise<void> {
  const member = await getTeamMember();
  const db = getAdminClient();
  if (!member || !db) return;
  const email = String(fd.get("email") ?? "").trim();
  const reader = await readerFromForm(fd);
  const slug = String(fd.get("book") ?? "");
  // Only books with chapters online can be given (the EPUB is built from them).
  const book = SLUG.test(slug) ? (await getOnlineBooks()).find((b) => b.slug === slug) : undefined;
  if (!reader || !book) redirect(readersHref(email, { error: "ebook" }));
  const { error } = await db.from("book_purchases").insert({
    user_id: reader.id,
    book_slug: book.slug,
    book_title: book.title.slice(0, 300),
    source: "manual",
    granted_by: member.email,
    note: cleanNote(fd.get("note")),
  });
  revalidatePath("/account/team");
  if (error?.code === "23505") redirect(readersHref(reader.email, { error: "owned" }));
  if (error) console.error("[team] ebook grant failed", error.message);
  redirect(readersHref(reader.email, error ? { error: "ebook" } : { done: "ebook" }));
}

/** Give a buyer more downloads of an ebook they own. */
export async function addEbookDownloads(fd: FormData): Promise<void> {
  const member = await getTeamMember();
  const db = getAdminClient();
  if (!member || !db) return;
  const email = String(fd.get("email") ?? "").trim();
  const reader = await readerFromForm(fd);
  const id = String(fd.get("purchase") ?? "");
  const extra = Number(fd.get("extra"));
  if (!reader || !UUID.test(id) || !Number.isInteger(extra) || extra < 1 || extra > MAX_EXTRA_DOWNLOADS) {
    redirect(readersHref(email, { error: "downloads" }));
  }
  const { data: row } = await db.from("book_purchases").select("download_limit").eq("id", id).eq("user_id", reader.id).maybeSingle();
  if (!row) redirect(readersHref(reader.email, { error: "downloads" }));
  // Only update if nobody changed the limit in between (two clicks at once add once).
  const { data: updated, error } = await db
    .from("book_purchases")
    .update({ download_limit: row.download_limit + extra })
    .eq("id", id)
    .eq("user_id", reader.id)
    .eq("download_limit", row.download_limit)
    .select("id");
  if (error) console.error("[team] download limit update failed", error.message);
  revalidatePath("/account/team");
  redirect(readersHref(reader.email, !error && updated?.length ? { done: "downloads" } : { error: "downloads" }));
}

// ---------- City Builders' Circle: applications and free membership ----------

const CIRCLE_MONTHS = new Set([1, 3, 6, 12]);
type CircleShow = "pending" | "approved" | "declined";

function membersHref(show: string, result: Record<string, string>): string {
  const p = new URLSearchParams({ tab: "members", ...(show && show !== "pending" ? { show } : {}), ...result });
  return `/account/team?${p.toString()}`;
}

async function applicantEmail(db: NonNullable<ReturnType<typeof getAdminClient>>, userId: string): Promise<string | null> {
  const { data } = await db.auth.admin.getUserById(userId);
  return data?.user?.email ?? null;
}

/** Approve or decline an application. The applicant is told by email. */
export async function decideCircleApplication(fd: FormData): Promise<void> {
  const member = await getTeamMember();
  const db = getAdminClient();
  if (!member || !db) return;
  const show = String(fd.get("show") ?? "pending") as CircleShow;
  const id = String(fd.get("user") ?? "");
  const decision = String(fd.get("decision") ?? "");
  if (!UUID.test(id) || (decision !== "approved" && decision !== "declined")) redirect(membersHref(show, { error: "decide" }));
  const note = cleanNote(fd.get("note"));
  const tierIn = String(fd.get("tier") ?? "");
  const tier = isCircleTier(tierIn) ? tierIn : null;
  const { data, error } = await db
    .from("circle_members")
    .update({ ...(tier ? { tier } : {}), status: decision, decided_by: member.email, decided_at: new Date().toISOString(), decision_note: note, updated_at: new Date().toISOString() })
    .eq("user_id", id)
    .select("full_name, tier")
    .maybeSingle();
  if (error || !data) {
    if (error) console.error("[team] circle decision failed", error.message);
    redirect(membersHref(show, { error: "decide" }));
  }
  const email = await applicantEmail(db, id);
  if (email) {
    const first = esc(data.full_name.split(" ")[0]);
    if (decision === "approved") {
      await sendEmail({
        to: email,
        subject: "Your City Builders' Circle application is approved",
        html: layout(
          "You're approved",
          `<p>Dear ${first},</p>
           <p>Your application to join City Builders' Circle has been approved for <strong>${circleTierLabel(data.tier)}</strong> membership. Pay for the year to open the members' area and ${tierHasLibrary(data.tier) ? "the DKCN library" : "the library books chosen for Associate members"}.</p>
           ${note ? `<p>${esc(note)}</p>` : ""}
           ${button(`${siteUrl}/city-builders/join`, "Complete your membership")}`,
        ),
        text: `Your application to join City Builders' Circle has been approved for ${circleTierLabel(data.tier)} membership. Complete your membership: ${siteUrl}/city-builders/join`,
      });
    } else {
      await sendEmail({
        to: email,
        subject: "Your City Builders' Circle application",
        html: layout(
          "Your application",
          `<p>Dear ${first},</p>
           <p>Thank you for applying to join City Builders' Circle. We are not able to approve your application at this time.${note ? ` ${esc(note)}` : ""}</p>
           <p>If you'd like to talk about it, reply to this email or visit ${esc(siteUrl)}/contact.</p>`,
        ),
        text: `Thank you for applying to join City Builders' Circle. We are not able to approve your application at this time.${note ? ` ${note}` : ""}`,
      });
    }
  }
  revalidatePath("/account/team");
  redirect(membersHref(show, { done: decision }));
}

/** Give membership by hand (paid another way, or free). Approves the applicant if needed. */
export async function giveCircleMembership(fd: FormData): Promise<void> {
  const member = await getTeamMember();
  const db = getAdminClient();
  if (!member || !db) return;
  const show = String(fd.get("show") ?? "pending");
  const id = String(fd.get("user") ?? "");
  const months = Number(fd.get("months"));
  const tier = String(fd.get("tier") ?? "");
  if (!UUID.test(id) || !CIRCLE_MONTHS.has(months) || !isCircleTier(tier)) redirect(membersHref(show, { error: "give" }));
  const { data: row } = await db.from("circle_members").select("status").eq("user_id", id).maybeSingle();
  if (!row) redirect(membersHref(show, { error: "give" }));
  if (row.status !== "approved") {
    await db
      .from("circle_members")
      .update({ status: "approved", tier, decided_by: member.email, decided_at: new Date().toISOString(), updated_at: new Date().toISOString() })
      .eq("user_id", id);
  } else {
    // Renewals follow the category given.
    await db.from("circle_members").update({ tier, updated_at: new Date().toISOString() }).eq("user_id", id);
  }
  const ends = await grantManualCircle({ userId: id, months, tier, grantedBy: member.email, note: cleanNote(fd.get("note")) });
  revalidatePath("/account/team");
  redirect(membersHref("approved", ends ? { done: "give" } : { error: "give" }));
}

/** Move a member's running (and paid-ahead) membership up to General or Premium, e.g. difference paid another way. */
export async function upgradeCircleByHand(fd: FormData): Promise<void> {
  const member = await getTeamMember();
  const db = getAdminClient();
  if (!member || !db) return;
  const id = String(fd.get("user") ?? "");
  if (!UUID.test(id)) redirect(membersHref("approved", { error: "upgrade" }));
  const target = String(fd.get("target") ?? "premium");
  if (target !== "general" && target !== "premium") redirect(membersHref("approved", { error: "upgrade" }));
  const changed = await upgradeCircle({ userId: id, target });
  revalidatePath("/account/team");
  redirect(membersHref("approved", changed ? { done: "upgrade" } : { error: "upgrade" }));
}
