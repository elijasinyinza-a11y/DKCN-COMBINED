"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getOnlineBooks } from "@dkcn/content";
import { grantManualAccess } from "@/lib/reading/access";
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
