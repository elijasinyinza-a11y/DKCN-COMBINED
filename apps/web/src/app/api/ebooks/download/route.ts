import { type NextRequest, NextResponse } from "next/server";
import { getEbookSource } from "@dkcn/content";
import { getAdminClient } from "@/lib/supabase/admin";
import { getCurrentUser } from "@/lib/supabase/server";
import { readDownloadToken } from "@/lib/ebooks/links";
import { buildEpub } from "@/lib/ebooks/epub";

/** Building a book with its figures can take a few seconds. */
export const maxDuration = 60;
export const dynamic = "force-dynamic";

const back = (req: NextRequest, reason: string) => NextResponse.redirect(new URL(`/account?ebook=${reason}#ebooks`, req.url), 303);

/**
 * A buyer's EPUB download. The link (from the account page) is signed and
 * lasts 24 hours, and only works for the buyer while signed in. Each download
 * is a personal copy with their name, and counts against their limit; it is
 * counted only once the file has been built.
 */
export async function GET(req: NextRequest) {
  const token = req.nextUrl.searchParams.get("t") ?? "";
  const link = readDownloadToken(token);
  if (!link) return back(req, "expired");

  const user = await getCurrentUser();
  if (!user) {
    const next = `${req.nextUrl.pathname}?t=${encodeURIComponent(token)}`;
    return NextResponse.redirect(new URL(`/account/sign-in?next=${encodeURIComponent(next)}`, req.url), 303);
  }
  if (user.id !== link.userId || !user.email) return back(req, "notyours");

  const db = getAdminClient();
  if (!db) return back(req, "unavailable");
  const { data: purchase } = await db
    .from("book_purchases")
    .select("created_at, download_count, download_limit")
    .eq("user_id", user.id)
    .eq("book_slug", link.bookSlug)
    .maybeSingle();
  if (!purchase) return back(req, "unavailable");
  if (purchase.download_count >= purchase.download_limit) return back(req, "limit");

  const [book, { data: profile }] = await Promise.all([getEbookSource(link.bookSlug), db.from("profiles").select("full_name").eq("id", user.id).maybeSingle()]);
  if (!book?.chapters.length) return back(req, "unavailable");

  let epub: Awaited<ReturnType<typeof buildEpub>>;
  try {
    epub = await buildEpub(book, { name: profile?.full_name ?? null, email: user.email, purchasedAt: new Date(purchase.created_at) });
  } catch (e) {
    console.error("[ebooks] build failed", e);
    return back(req, "error");
  }

  const { data: counted, error } = await db.rpc("use_ebook_download", { p_user: user.id, p_book: link.bookSlug });
  if (error) {
    console.error("[ebooks] count failed", error.message);
    return back(req, "error");
  }
  if (!counted) return back(req, "limit");

  const ascii = epub.filename.replace(/[^\x20-\x7e]/g, "").replace(/"/g, "") || "ebook.epub";
  return new NextResponse(Buffer.from(epub.data), {
    headers: {
      "Content-Type": "application/epub+zip",
      "Content-Disposition": `attachment; filename="${ascii}"; filename*=UTF-8''${encodeURIComponent(epub.filename)}`,
      "Cache-Control": "private, no-store",
      "X-Robots-Tag": "noindex",
    },
  });
}
