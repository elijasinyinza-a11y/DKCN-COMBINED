import "server-only";
import { getAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";

export type BookPurchase = {
  id: string;
  book_slug: string;
  book_title: string;
  download_count: number;
  download_limit: number;
  last_downloaded_at: string | null;
  created_at: string;
};

/** Whether the signed-in reader has bought this book (their own session, row level security). */
export async function ownsBook(bookSlug: string): Promise<boolean> {
  if (!isSupabaseConfigured) return false;
  const supabase = await createClient();
  const { data } = await supabase.from("book_purchases").select("id").eq("book_slug", bookSlug).limit(1);
  return !!data?.length;
}

/** The signed-in reader's ebooks, newest first. */
export async function myEbooks(): Promise<BookPurchase[]> {
  if (!isSupabaseConfigured) return [];
  const supabase = await createClient();
  const { data } = await supabase
    .from("book_purchases")
    .select("id, book_slug, book_title, download_count, download_limit, last_downloaded_at, created_at")
    .order("created_at", { ascending: false });
  return (data ?? []) as BookPurchase[];
}

/** Record a paid ebook order as owned. Safe to call twice (one row per reader and book). */
export async function grantEbook(order: { id: string; user_id: string; book_slug: string | null; label: string }): Promise<void> {
  const db = getAdminClient();
  if (!db || !order.book_slug) return;
  const { error } = await db.from("book_purchases").insert({
    user_id: order.user_id,
    book_slug: order.book_slug,
    book_title: order.label.replace(/^Ebook:\s*/, "").slice(0, 300),
    order_id: order.id,
  });
  // 23505: already owned (bought twice, or this order already granted).
  if (error && error.code !== "23505") console.error("[ebooks] grant failed", error.message);
}
