import type { SupabaseClient } from "@supabase/supabase-js";
import { getOnlineBooks } from "@dkcn/content";
import { FormMessage } from "@/components/account/Field";
import { addEbookDownloads, grantEbookByHand, grantLibraryAccess } from "./actions";

type Reader = { id: string; email: string; email_confirmed_at: string | null; created_at: string; full_name: string | null };

type Period = { id: string; starts_at: string; ends_at: string; source: "purchase" | "manual"; granted_by: string | null; note: string | null };

type Purchase = {
  id: string;
  book_slug: string;
  book_title: string;
  source: "purchase" | "manual";
  granted_by: string | null;
  note: string | null;
  download_count: number;
  download_limit: number;
  created_at: string;
};

const EXTRA_DOWNLOADS = 5;

const day = (iso: string) => new Date(iso).toLocaleDateString("en-GB", { dateStyle: "medium", timeZone: "Africa/Lusaka" });

const DONE: Record<string, string> = {
  access: "Library access given. The reader can sign in and read every book now.",
  ebook: "Ebook given. It is on the reader's account page to download, and open in the online reader.",
  downloads: `${EXTRA_DOWNLOADS} more downloads added.`,
};

const ERRORS: Record<string, string> = {
  access: "Library access couldn't be given. Please try again.",
  ebook: "The ebook couldn't be given. Please try again.",
  owned: "This reader already has that ebook. Add downloads instead if they need more.",
  downloads: "The downloads couldn't be added. Refresh the page and try again.",
};

const fieldClass = "min-h-11 rounded-lg border border-[#8f826b] bg-white px-4 text-[15px] text-text focus:border-gold";
const buttonClass = "min-h-11 rounded-lg bg-gold px-5 font-semibold text-white hover:bg-gold-deep";

function Origin({ source, grantedBy, note }: { source: "purchase" | "manual"; grantedBy: string | null; note: string | null }) {
  return (
    <span className="text-sm text-muted">
      {source === "purchase" ? "Paid online" : `Given by ${grantedBy ?? "the team"}`}
      {note ? ` · ${note}` : ""}
    </span>
  );
}

/**
 * Team page, Readers tab: find a reader by email, then give library access or
 * an ebook by hand, or add downloads. Every change is checked again in the
 * server actions.
 */
export async function ReadersPanel({ db, email, done, error }: { db: SupabaseClient; email: string; done?: string; error?: string }) {
  let reader: Reader | null = null;
  let periods: Period[] = [];
  let purchases: Purchase[] = [];
  let failed = false;

  if (email) {
    const found = await db.rpc("find_reader", { p_email: email });
    failed = !!found.error;
    if (found.error) console.error("[team] find_reader failed", found.error.message);
    reader = ((found.data as Reader[] | null) ?? [])[0] ?? null;
    if (reader) {
      const [p, b] = await Promise.all([
        db
          .from("reading_access")
          .select("id, starts_at, ends_at, source, granted_by, note")
          .eq("user_id", reader.id)
          .order("ends_at", { ascending: false })
          .limit(12),
        db
          .from("book_purchases")
          .select("id, book_slug, book_title, source, granted_by, note, download_count, download_limit, created_at")
          .eq("user_id", reader.id)
          .order("created_at", { ascending: false }),
      ]);
      failed = !!p.error || !!b.error;
      periods = (p.data ?? []) as Period[];
      purchases = (b.data ?? []) as Purchase[];
    }
  }

  const now = new Date().toISOString();
  const running = periods.some((p) => p.starts_at <= now && p.ends_at > now);
  const accessEnd = running ? periods[0]?.ends_at : null;
  const owned = new Set(purchases.map((p) => p.book_slug));
  const books = reader ? (await getOnlineBooks()).filter((b) => !owned.has(b.slug)) : [];

  return (
    <div className="flex flex-col gap-8">
      <p className="-mt-2 max-w-2xl text-[15px] leading-relaxed text-muted">
        Give library access or an ebook to a reader who paid another way (for example mobile money sent over WhatsApp), or as a gift, and add
        downloads for a buyer who has used theirs. The reader needs a DKCN account with the email you search for.
      </p>

      <form action="/account/team" method="get" role="search" className="flex flex-wrap items-end gap-3">
        <input type="hidden" name="tab" value="readers" />
        <div className="flex min-w-[260px] flex-1 flex-col gap-1.5 sm:max-w-md">
          <label htmlFor="reader-email" className="text-sm font-semibold text-text">
            Reader&apos;s email
          </label>
          <input id="reader-email" name="email" type="email" required defaultValue={email} autoComplete="off" className={fieldClass} />
        </div>
        <button type="submit" className={buttonClass}>
          Find reader
        </button>
      </form>

      {email && failed ? (
        <p role="alert" className="rounded-2xl border border-line bg-white p-6 text-text">
          The reader couldn&apos;t be looked up just now. Please try again in a moment.
        </p>
      ) : email && !reader ? (
        <p role="status" className="rounded-2xl border border-dashed border-line bg-white p-6 text-muted">
          No account uses <strong className="text-text">{email}</strong>. Ask the reader to sign up on the site with this email first, then search
          again.
        </p>
      ) : reader ? (
        <section aria-labelledby="reader-name" className="flex flex-col gap-6 rounded-2xl border border-line bg-white p-6">
          <header className="flex flex-col gap-1">
            <h2 id="reader-name" className="font-display text-3xl font-bold">
              {reader.full_name || reader.email}
            </h2>
            <p className="text-sm text-muted">
              {reader.full_name ? `${reader.email} · ` : ""}Joined {day(reader.created_at)}
              {reader.email_confirmed_at ? "" : " · Email not confirmed yet (they need to confirm it before they can sign in)"}
            </p>
          </header>

          {(done && DONE[done]) || (error && ERRORS[error]) ? <FormMessage message={done ? DONE[done] : undefined} error={error ? ERRORS[error] : undefined} /> : null}

          <div className="flex flex-col gap-4 border-t border-line pt-6">
            <h3 className="font-display text-2xl font-bold">Library subscription</h3>
            <p className="text-[15px] text-text">
              {accessEnd ? (
                <>
                  Active until <strong>{day(accessEnd)}</strong>.
                </>
              ) : (
                "No library access running."
              )}
            </p>
            {periods.length > 0 && (
              <ul className="flex flex-col gap-2">
                {periods.map((p) => (
                  <li key={p.id} className="flex flex-col rounded-lg bg-ivory px-4 py-3">
                    <span className="text-[15px] font-semibold text-text">
                      {day(p.starts_at)} – {day(p.ends_at)}
                    </span>
                    <Origin source={p.source} grantedBy={p.granted_by} note={p.note} />
                  </li>
                ))}
              </ul>
            )}
            <form action={grantLibraryAccess} className="flex flex-wrap items-start gap-3">
              <input type="hidden" name="user" value={reader.id} />
              <input type="hidden" name="email" value={reader.email} />
              <div className="flex flex-col gap-1.5">
                <label htmlFor="access-months" className="text-sm font-semibold text-text">
                  Length
                </label>
                <select id="access-months" name="months" defaultValue="1" className={fieldClass}>
                  <option value="7d">7 days</option>
                  <option value="1">1 month</option>
                  <option value="3">3 months</option>
                  <option value="6">6 months</option>
                  <option value="12">12 months</option>
                </select>
              </div>
              <div className="flex min-w-[240px] flex-1 flex-col gap-1.5">
                <label htmlFor="access-note" className="text-sm font-semibold text-text">
                  Note
                </label>
                <input id="access-note" name="note" maxLength={300} aria-describedby="access-note-hint" className={fieldClass} />
                <span id="access-note-hint" className="text-xs text-muted">
                  How it was paid and the reference, or &ldquo;gift&rdquo;. Only the team sees this.
                </span>
              </div>
              <button type="submit" className={`${buttonClass} sm:mt-[26px]`}>
                Give library access
              </button>
            </form>
            <p className="text-xs text-subtle">It starts now, or when their current access ends, so no time is lost.</p>
          </div>

          <div className="flex flex-col gap-4 border-t border-line pt-6">
            <h3 className="font-display text-2xl font-bold">Ebooks</h3>
            {purchases.length === 0 ? (
              <p className="text-[15px] text-muted">No ebooks yet.</p>
            ) : (
              <ul className="flex flex-col gap-3">
                {purchases.map((b) => {
                  const left = Math.max(0, b.download_limit - b.download_count);
                  return (
                    <li key={b.id} className="flex flex-wrap items-center justify-between gap-3 rounded-lg bg-ivory px-4 py-3">
                      <div className="flex flex-col">
                        <span className="font-semibold text-text">{b.book_title}</span>
                        <Origin source={b.source} grantedBy={b.granted_by} note={b.note} />
                        <span className="text-sm text-muted">
                          {b.download_count} of {b.download_limit} downloads used{left === 0 ? " — none left" : ""} · since {day(b.created_at)}
                        </span>
                      </div>
                      <form action={addEbookDownloads}>
                        <input type="hidden" name="user" value={reader.id} />
                        <input type="hidden" name="email" value={reader.email} />
                        <input type="hidden" name="purchase" value={b.id} />
                        <input type="hidden" name="extra" value={EXTRA_DOWNLOADS} />
                        <button
                          type="submit"
                          aria-label={`Add ${EXTRA_DOWNLOADS} downloads of ${b.book_title}`}
                          className="min-h-10 rounded-lg border border-line bg-white px-4 text-sm font-semibold text-text hover:border-gold-soft"
                        >
                          Add {EXTRA_DOWNLOADS} downloads
                        </button>
                      </form>
                    </li>
                  );
                })}
              </ul>
            )}
            {books.length > 0 ? (
              <form action={grantEbookByHand} className="flex flex-wrap items-start gap-3">
                <input type="hidden" name="user" value={reader.id} />
                <input type="hidden" name="email" value={reader.email} />
                <div className="flex min-w-[240px] flex-col gap-1.5">
                  <label htmlFor="ebook-book" className="text-sm font-semibold text-text">
                    Book
                  </label>
                  <select id="ebook-book" name="book" required defaultValue="" className={fieldClass}>
                    <option value="" disabled>
                      Choose a book
                    </option>
                    {books.map((b) => (
                      <option key={b.slug} value={b.slug}>
                        {b.volumeNumber ? `Vol ${b.volumeNumber}: ` : ""}
                        {b.title}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="flex min-w-[240px] flex-1 flex-col gap-1.5">
                  <label htmlFor="ebook-note" className="text-sm font-semibold text-text">
                    Note
                  </label>
                  <input id="ebook-note" name="note" maxLength={300} aria-describedby="ebook-note-hint" className={fieldClass} />
                  <span id="ebook-note-hint" className="text-xs text-muted">
                    How it was paid and the reference, or &ldquo;gift&rdquo;. Only the team sees this.
                  </span>
                </div>
                <button type="submit" className={`${buttonClass} sm:mt-[26px]`}>
                  Give this ebook
                </button>
              </form>
            ) : (
              <p className="text-sm text-subtle">
                {purchases.length ? "They already have every book that is online." : "Books can be given once their chapters are online."}
              </p>
            )}
          </div>
        </section>
      ) : null}
    </div>
  );
}
