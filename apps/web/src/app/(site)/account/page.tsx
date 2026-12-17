import type { Metadata } from "next";
import Link from "next/link";
import { getSubscriptionEnd } from "@/lib/reading/access";
import { redirect } from "next/navigation";
import { Container, Eyebrow } from "@dkcn/ui";
import { circleTierLabel, formatDate, keyHref, progressChapterHref, tierHasLibrary } from "@dkcn/content";
import { AccountsComingSoon } from "@/components/account/AuthCard";
import { FormMessage } from "@/components/account/Field";
import { ProfileForm } from "@/components/account/ProfileForm";
import { Button } from "@/components/Button";
import { SaveForOffline } from "@/components/pwa/SaveForOffline";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createClient, getCurrentUser } from "@/lib/supabase/server";
import { cancelPartnership } from "@/lib/payments/actions";
import { formatKwacha } from "@/lib/payments/designations";
import { isTeamEmail } from "@/lib/team";
import { myEbooks } from "@/lib/ebooks/access";
import { getMyCircle } from "@/lib/circle/access";
import { downloadEbook } from "@/lib/ebooks/actions";

const EBOOK_MESSAGES: Record<string, { error?: string; message?: string }> = {
  owned: { message: "You already own this ebook. Download it below." },
  expired: { error: "That download link has expired. Press Download EPUB again for a fresh one." },
  limit: { error: "You've used all the downloads for this ebook. Please contact us and we'll add more." },
  notyours: { error: "That download link belongs to another account. Sign in with the account that bought the ebook." },
  unavailable: { error: "This ebook can't be downloaded right now. Please try again later or contact us." },
  error: { error: "Something went wrong while preparing your ebook. Please try again." },
};

export const metadata: Metadata = { title: "My account", robots: { index: false } };

type Progress = {
  volume_slug: string;
  volume_number: number | null;
  volume_title: string | null;
  chapter_slug: string;
  chapter_number: number | null;
  chapter_title: string | null;
  updated_at: string;
};

type Gift = { id: string; amount: number; designation_label: string; kind: string; status: string; paid_at: string | null; created_at: string };
type Partnership = { id: string; amount: number; designation_label: string; method: string; status: string; next_reminder_on: string | null };

const giftDate = (iso: string) => new Date(iso).toLocaleDateString("en-GB", { dateStyle: "medium", timeZone: "Africa/Lusaka" });

export default async function AccountPage({ searchParams }: { searchParams: Promise<{ updated?: string; partnership?: string; ebook?: string }> }) {
  if (!isSupabaseConfigured) return <AccountsComingSoon />;
  const user = await getCurrentUser();
  if (!user) redirect("/account/sign-in?next=/account");

  const supabase = await createClient();
  const [subscriptionEnd, ebooks, circle] = await Promise.all([getSubscriptionEnd(), myEbooks(), getMyCircle()]);
  const [{ data: profile }, { data: progress }, { data: saved }, { data: reads }, { data: gifts }, { data: partnerships }] = await Promise.all([
    supabase.from("profiles").select("full_name, phone, country").eq("id", user.id).maybeSingle(),
    supabase.from("reading_progress").select("*").order("updated_at", { ascending: false }).limit(6),
    supabase.from("saved_keys").select("key_date, title").order("created_at", { ascending: false }).limit(50),
    supabase.from("chapters_read").select("volume_slug"),
    supabase
      .from("gifts")
      .select("id, amount, designation_label, kind, status, paid_at, created_at")
      .eq("status", "successful")
      .order("paid_at", { ascending: false })
      .limit(24),
    supabase.from("partnerships").select("id, amount, designation_label, method, status, next_reminder_on").eq("status", "active"),
  ]);
  const giftList = (gifts ?? []) as Gift[];
  const yearNow = new Date().getFullYear();
  const totalThisYear = giftList.filter((g) => g.paid_at && new Date(g.paid_at).getFullYear() === yearNow).reduce((sum, g) => sum + Number(g.amount), 0);
  const readCount = new Map<string, number>();
  (reads ?? []).forEach((r: { volume_slug: string }) => readCount.set(r.volume_slug, (readCount.get(r.volume_slug) ?? 0) + 1));
  const firstName = profile?.full_name?.split(" ")[0];
  const sp = await searchParams;
  const updated = sp.updated === "password";

  return (
    <>
      <section className="bg-ink text-cream">
        <Container className="flex flex-wrap items-end justify-between gap-6 py-14">
          <div className="flex flex-col gap-3">
            <Eyebrow tone="light">My account</Eyebrow>
            <h1 className="font-display text-4xl font-semibold sm:text-5xl">{firstName ? `Welcome, ${firstName}` : "Welcome"}</h1>
            <p className="text-cream-muted">{user.email}</p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            {isTeamEmail(user.email) && (
              <Link
                href="/admin"
                className="inline-flex min-h-11 items-center rounded-lg bg-gold-pale px-5 text-sm font-semibold text-ink hover:text-ink"
              >
                Admin
              </Link>
            )}
            {isTeamEmail(user.email) && (
              <Link
                href="/account/team"
                className="inline-flex min-h-11 items-center rounded-lg bg-gold-pale px-5 text-sm font-semibold text-ink hover:text-ink"
              >
                Team inbox
              </Link>
            )}
          <form action="/auth/sign-out" method="post">
            <button type="submit" className="min-h-11 rounded-lg border border-ink-line px-5 text-sm font-semibold text-cream hover:bg-white/5">
              Sign out
            </button>
          </form>
          </div>
        </Container>
      </section>

      <Container className="grid gap-10 py-14 lg:grid-cols-[1fr_380px]">
        <div className="flex flex-col gap-12">
          {updated && <FormMessage message="Your new password is saved." />}
          {sp.partnership === "cancelled" && <FormMessage message="Your monthly partnership has been stopped. Thank you for all you've given." />}
          {sp.partnership === "error" && <FormMessage error="We couldn't stop your card partnership just now. Please try again, or contact us." />}

          <section aria-labelledby="continue">
            <h2 id="continue" className="mb-4 font-display text-3xl font-semibold">
              Continue reading
            </h2>
            {progress?.length ? (
              <ul className="grid gap-4 sm:grid-cols-2">
                {(progress as Progress[]).map((p) => (
                  <li key={p.volume_slug}>
                    <Link
                      href={progressChapterHref(p.volume_slug, p.chapter_slug)}
                      className="flex h-full flex-col gap-1.5 rounded-2xl border border-line bg-white p-6 text-text hover:border-[#c91f32] hover:text-text"
                    >
                      <span className="text-xs text-subtle">
                        {p.volume_number != null ? `Volume ${p.volume_number} · ` : ""}
                        {readCount.get(p.volume_slug) ?? 0} chapters read
                      </span>
                      <span className="font-display text-xl font-bold">{p.volume_title}</span>
                      <span className="text-[15px] text-muted">
                        {p.chapter_number != null ? `Chapter ${p.chapter_number}: ${p.chapter_title}` : p.chapter_title}
                      </span>
                      <span className="mt-1 text-sm font-semibold text-[#b51d2b]">Continue →</span>
                    </Link>
                  </li>
                ))}
              </ul>
            ) : (
              <div className="rounded-2xl border border-dashed border-line bg-white p-6 text-muted">
                Start a book and your place will be kept here.{" "}
                <Link href="/read/volumes" className="font-semibold">
                  Browse the library →
                </Link>
              </div>
            )}
          </section>

          <section aria-labelledby="saved">
            {saved?.length ? <SaveForOffline urls={saved.map((k: { key_date: string }) => keyHref(k.key_date))} /> : null}
            <h2 id="saved" className="mb-4 font-display text-3xl font-semibold">
              Saved keys
            </h2>
            {saved?.length ? (
              <ul className="flex flex-col divide-y divide-line rounded-2xl border border-line bg-white">
                {saved.map((k: { key_date: string; title: string | null }) => (
                  <li key={k.key_date}>
                    <Link href={keyHref(k.key_date)} className="flex flex-col gap-1 p-5 text-text hover:bg-ivory hover:text-text">
                      <span className="text-xs text-subtle">{formatDate(k.key_date, { weekday: true })}</span>
                      <span className="font-display text-xl font-bold">{k.title ?? "Daily key"}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            ) : (
              <div className="rounded-2xl border border-dashed border-line bg-white p-6 text-muted">
                Tap <strong>Save</strong> on any daily key to keep it here.{" "}
                <Link href="/read" className="font-semibold">
                  Go to the daily keys →
                </Link>
              </div>
            )}
          </section>

          <section aria-labelledby="giving">
            <div className="mb-4 flex flex-wrap items-baseline justify-between gap-3">
              <h2 id="giving" className="font-display text-3xl font-semibold">
                My giving
              </h2>
              {totalThisYear > 0 && <span className="text-sm text-muted">{formatKwacha(totalThisYear)} given in {yearNow}</span>}
            </div>
            {giftList.length ? (
              <ul className="flex flex-col divide-y divide-line rounded-2xl border border-line bg-white">
                {giftList.map((g) => (
                  <li key={g.id} className="flex flex-wrap items-center justify-between gap-2 p-5">
                    <span className="flex flex-col gap-0.5">
                      <span className="font-semibold text-text">{g.designation_label}</span>
                      <span className="text-xs text-subtle">
                        {giftDate(g.paid_at ?? g.created_at)} · {g.kind === "one_time" ? "One-time gift" : "Monthly partnership"}
                      </span>
                    </span>
                    <span className="font-display text-xl font-bold">{formatKwacha(Number(g.amount))}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <div className="rounded-2xl border border-dashed border-line bg-white p-6 text-muted">
                Gifts you make with this email address will appear here.{" "}
                <Link href="/partner/give" className="font-semibold">
                  Give →
                </Link>
              </div>
            )}
          </section>
        </div>

        <aside className="flex flex-col gap-6">
          {(ebooks.length > 0 || (sp.ebook && EBOOK_MESSAGES[sp.ebook])) && (
            <section id="ebooks" aria-labelledby="ebooks-title" className="scroll-mt-28 rounded-2xl border border-[#e8b9be] bg-white p-7">
              <h2 id="ebooks-title" className="mb-3 font-display text-2xl font-bold">
                My ebooks
              </h2>
              {sp.ebook && EBOOK_MESSAGES[sp.ebook] && (
                <div className="mb-4">
                  <FormMessage {...EBOOK_MESSAGES[sp.ebook]} />
                </div>
              )}
              {ebooks.length > 0 && (
                <ul className="flex flex-col divide-y divide-line">
                  {ebooks.map((e) => {
                    const left = Math.max(0, e.download_limit - e.download_count);
                    return (
                      <li key={e.id} className="flex flex-col gap-2 py-4 first:pt-0 last:pb-0">
                        <Link href={`/bookstore/${e.book_slug}`} className="font-semibold text-text">
                          {e.book_title}
                        </Link>
                        <p className="text-sm text-muted">
                          {left > 0 ? `${left} download${left === 1 ? "" : "s"} left` : "No downloads left – contact us for more"} · EPUB with your name
                        </p>
                        <div className="flex flex-wrap gap-3">
                          {left > 0 && (
                            <form action={downloadEbook}>
                              <input type="hidden" name="book" value={e.book_slug} />
                              <button type="submit" className="min-h-11 rounded-lg bg-gold px-5 text-[15px] font-semibold text-white hover:bg-gold-deep">
                                Download EPUB<span className="sr-only">: {e.book_title}</span>
                              </button>
                            </form>
                          )}
                          <Button href={`/read/books/${e.book_slug}`} variant="outline-dark">
                            Read online<span className="sr-only">: {e.book_title}</span>
                          </Button>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              )}
              <p className="mt-4 text-xs text-subtle">
                Open EPUB files with your phone&apos;s book app (Apple Books, Google Play Books) or any e-reader. For Kindle, use Send to Kindle.
              </p>
            </section>
          )}
          <section aria-labelledby="library" className="rounded-2xl border border-[#e8b9be] bg-white p-7">
            <h2 id="library" className="mb-3 font-display text-2xl font-bold">
              Library subscription
            </h2>
            {subscriptionEnd ? (
              <>
                <p className="text-[15px] text-muted">
                  Active until{" "}
                  <strong className="text-text">
                    {new Date(subscriptionEnd).toLocaleDateString("en-GB", { dateStyle: "long", timeZone: "Africa/Lusaka" })}
                  </strong>
                  . Every ebook in the library is open to you.
                </p>
                <div className="mt-4 flex flex-wrap gap-3">
                  <Button href="/read/volumes">Read</Button>
                  <Button href="/subscribe" variant="outline-dark">
                    Renew
                  </Button>
                </div>
              </>
            ) : (
              <>
                <p className="text-[15px] text-muted">Subscribe to read every ebook in the library online. The featured book, and the introduction and chapter 1 of every book, stay free.</p>
                <div className="mt-4">
                  <Button href="/subscribe">See plans</Button>
                </div>
              </>
            )}
          </section>
          {circle.member && (
            <section aria-labelledby="circle" className="rounded-2xl border border-[#e8b9be] bg-white p-7">
              <h2 id="circle" className="mb-3 font-display text-2xl font-bold">
                City Builders&apos; Circle
              </h2>
              <p className="text-[15px] text-muted">
                {circle.endsAt ? (
                  <>
                    {circleTierLabel(circle.tier ?? "general")} member until{" "}
                    <strong className="text-text">{new Date(circle.endsAt).toLocaleDateString("en-GB", { dateStyle: "long", timeZone: "Africa/Lusaka" })}</strong>.{" "}
                    {tierHasLibrary(circle.tier) ? "Your membership includes the library." : "Your membership includes the library books chosen for Associate members."}
                  </>
                ) : circle.member.status === "pending" ? (
                  "Your application is with the team."
                ) : circle.member.status === "approved" ? (
                  `Approved for ${circleTierLabel(circle.member.tier)} membership. Pay for the year to join.`
                ) : (
                  "Your application was not approved."
                )}
              </p>
              <div className="mt-4 flex flex-wrap gap-3">
                {circle.endsAt ? <Button href="/city-builders/members">Members&apos; area</Button> : <Button href="/city-builders/join">View</Button>}
              </div>
            </section>
          )}
          <section aria-labelledby="details" className="rounded-2xl border border-line bg-white p-7">
            <h2 id="details" className="mb-5 font-display text-2xl font-bold">
              Your details
            </h2>
            <ProfileForm profile={profile ?? { full_name: null, phone: null, country: null }} />
            <Link href="/account/reset-password" className="mt-5 inline-block text-sm">
              Change password
            </Link>
          </section>
          <section aria-labelledby="partnership" className="rounded-2xl bg-ink p-7 text-cream">
            <h2 id="partnership" className="font-display text-2xl font-bold">
              Partnership
            </h2>
            {(partnerships as Partnership[] | null)?.length ? (
              <ul className="mt-4 flex flex-col gap-4">
                {(partnerships as Partnership[]).map((p) => (
                  <li key={p.id} className="rounded-xl border border-ink-line p-4">
                    <p className="font-display text-xl font-bold">{formatKwacha(Number(p.amount))} a month</p>
                    <p className="text-sm text-cream-muted">{p.designation_label}</p>
                    <p className="mt-1 text-xs text-cream-muted">
                      {p.method === "card"
                        ? "Card, charged automatically each month"
                        : `Mobile money${p.next_reminder_on ? `, next reminder ${giftDate(`${p.next_reminder_on}T12:00:00Z`)}` : ""}`}
                    </p>
                    <details className="mt-3 text-sm">
                      <summary className="cursor-pointer font-semibold text-gold-pale">Stop this partnership</summary>
                      <form action={cancelPartnership} className="mt-2 flex flex-col items-start gap-2">
                        <input type="hidden" name="id" value={p.id} />
                        <span className="text-cream-muted">No further monthly gifts or reminders. Past gifts stay in your history.</span>
                        <button type="submit" className="min-h-10 rounded-lg border border-[#e8b9be] px-4 font-semibold text-gold-pale hover:bg-white/5">
                          Yes, stop it
                        </button>
                      </form>
                    </details>
                  </li>
                ))}
              </ul>
            ) : (
              <>
                <p className="mt-2 text-sm leading-relaxed text-cream-muted">Partner monthly by mobile money or card to carry the message further.</p>
                <Button href="/partner" variant="outline-light" className="mt-5">
                  Become a partner
                </Button>
              </>
            )}
          </section>
        </aside>
      </Container>
    </>
  );
}
