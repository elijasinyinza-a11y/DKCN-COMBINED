import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { Container, Eyebrow } from "@dkcn/ui";
import { AccountsComingSoon } from "@/components/account/AuthCard";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { getAdminClient } from "@/lib/supabase/admin";
import { getCurrentUser } from "@/lib/supabase/server";
import { getTeamMember } from "@/lib/team";
import { setMessageHandled } from "./actions";
import { ReadersPanel } from "./ReadersPanel";
import { MembersPanel } from "./MembersPanel";

export const metadata: Metadata = { title: "Team inbox", robots: { index: false } };

const PER_PAGE = 25;

type Message = {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  subject: string | null;
  message: string;
  handled: boolean;
  created_at: string;
};

type Testimony = {
  id: string;
  name: string;
  email: string | null;
  location: string | null;
  text: string;
  consent: boolean;
  sanity_id: string | null;
  created_at: string;
};

type Tab = "messages" | "testimonies" | "readers" | "members";
type Show = "open" | "handled" | "all";

const when = (iso: string) =>
  new Date(iso).toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short", timeZone: "Africa/Lusaka" });

function href(tab: Tab, show: Show, page = 1) {
  const p = new URLSearchParams();
  if (tab !== "messages") p.set("tab", tab);
  if (tab === "messages" && show !== "open") p.set("show", show);
  if (page > 1) p.set("page", String(page));
  const q = p.toString();
  return `/account/team${q ? `?${q}` : ""}`;
}

function replyHref(email: string, subject: string | null) {
  const s = subject ? `Re: ${subject}` : "Your message to DKCN";
  return `mailto:${email}?subject=${encodeURIComponent(s)}`;
}

function Pill({ href: to, current, children }: { href: string; current: boolean; children: React.ReactNode }) {
  return (
    <Link
      href={to}
      aria-current={current ? "page" : undefined}
      className={
        current
          ? "inline-flex min-h-10 items-center rounded-full bg-ink px-4 text-sm font-semibold text-cream hover:text-cream"
          : "inline-flex min-h-10 items-center rounded-full border border-line bg-white px-4 text-sm font-semibold text-text hover:border-[#c91f32] hover:text-text"
      }
    >
      {children}
    </Link>
  );
}

export default async function TeamPage({ searchParams }: { searchParams: Promise<{ tab?: string; show?: string; page?: string; email?: string; done?: string; error?: string }> }) {
  if (!isSupabaseConfigured) return <AccountsComingSoon />;
  const signedIn = await getCurrentUser();
  if (!signedIn) redirect("/account/sign-in?next=/account/team");
  // Not on the team: behave as if the page doesn't exist.
  const member = await getTeamMember();
  if (!member) notFound();

  const sp = await searchParams;
  const tab: Tab = sp.tab === "testimonies" || sp.tab === "readers" || sp.tab === "members" ? sp.tab : "messages";
  const show: Show = sp.show === "handled" || sp.show === "all" ? sp.show : "open";
  const page = Math.max(1, Math.min(1000, Number.parseInt(sp.page ?? "1", 10) || 1));
  const from = (page - 1) * PER_PAGE;

  const db = getAdminClient();

  let rows: Message[] | Testimony[] = [];
  let total = 0;
  let openCount = 0;
  let failed = false;

  if (db) {
    const openQuery = db.from("contact_messages").select("id", { count: "exact", head: true }).eq("handled", false);
    if (tab === "readers" || tab === "members") {
      const open = await openQuery;
      openCount = open.count ?? 0;
    } else if (tab === "messages") {
      let q = db
        .from("contact_messages")
        .select("id, name, email, phone, subject, message, handled, created_at", { count: "exact" })
        .order("created_at", { ascending: false })
        .range(from, from + PER_PAGE - 1);
      if (show !== "all") q = q.eq("handled", show === "handled");
      const [res, open] = await Promise.all([q, openQuery]);
      failed = !!res.error || !!open.error;
      rows = (res.data ?? []) as Message[];
      total = res.count ?? 0;
      openCount = open.count ?? 0;
    } else {
      const [res, open] = await Promise.all([
        db
          .from("testimony_submissions")
          .select("id, name, email, location, text, consent, sanity_id, created_at", { count: "exact" })
          .order("created_at", { ascending: false })
          .range(from, from + PER_PAGE - 1),
        openQuery,
      ]);
      failed = !!res.error || !!open.error;
      rows = (res.data ?? []) as Testimony[];
      total = res.count ?? 0;
      openCount = open.count ?? 0;
    }
    if (failed) console.error("[team] could not load inbox");
  }

  const pages = Math.max(1, Math.ceil(total / PER_PAGE));
  const emptyText =
    tab === "testimonies"
      ? "No testimonies have been sent yet."
      : show === "open"
        ? "No open messages. Everything has been handled."
        : show === "handled"
          ? "No handled messages yet."
          : "No messages yet.";

  return (
    <>
      <section className="bg-ink text-cream">
        <Container className="flex flex-wrap items-end justify-between gap-6 py-14">
          <div className="flex flex-col gap-3">
            <Eyebrow tone="light">Team</Eyebrow>
            <h1 className="font-display text-4xl font-semibold sm:text-5xl">Team inbox</h1>
            <p className="text-cream-muted">Messages and testimonies sent through the site, and readers&apos; library access and ebooks, and City Builders&apos; Circle members.</p>
          </div>
          <Link href="/account" className="text-sm font-semibold text-[#f08b97] hover:text-white">
            ← My account
          </Link>
        </Container>
      </section>

      <Container className="flex flex-col gap-8 py-12">
        <nav aria-label="Inbox sections" className="flex flex-wrap gap-2">
          <Pill href={href("messages", "open")} current={tab === "messages"}>
            Contact messages{openCount ? ` (${openCount} open)` : ""}
          </Pill>
          <Pill href={href("testimonies", "open")} current={tab === "testimonies"}>
            Testimonies
          </Pill>
          <Pill href={href("readers", "open")} current={tab === "readers"}>
            Readers
          </Pill>
          <Pill href={href("members", "open")} current={tab === "members"}>
            City Builders
          </Pill>
        </nav>

        {tab === "messages" && (
          <nav aria-label="Filter messages" className="-mt-4 flex flex-wrap gap-2">
            <Pill href={href("messages", "open")} current={show === "open"}>
              Open
            </Pill>
            <Pill href={href("messages", "handled")} current={show === "handled"}>
              Handled
            </Pill>
            <Pill href={href("messages", "all")} current={show === "all"}>
              All
            </Pill>
          </nav>
        )}

        {tab === "testimonies" && (
          <p className="-mt-2 max-w-2xl text-[15px] leading-relaxed text-muted">
            Testimonies appear on the site only after they're approved in the Studio (Testimonies → tick <em>Approved</em>).
          </p>
        )}

        {!db ? (
          <p role="status" className="rounded-2xl border border-dashed border-line bg-white p-6 text-muted">
            The team inbox needs the Supabase secret key (<code>SUPABASE_SECRET_KEY</code>) to be set in Vercel.
          </p>
        ) : tab === "members" ? (
          <MembersPanel
            db={db}
            show={sp.show === "approved" || sp.show === "declined" ? sp.show : "pending"}
            done={sp.done}
            error={sp.error}
          />
        ) : tab === "readers" ? (
          <ReadersPanel db={db} email={(sp.email ?? "").trim().slice(0, 254)} done={sp.done} error={sp.error} />
        ) : failed ? (
          <p role="alert" className="rounded-2xl border border-line bg-white p-6 text-text">
            The inbox couldn&apos;t be loaded just now. Please refresh the page in a moment.
          </p>
        ) : rows.length === 0 ? (
          <p className="rounded-2xl border border-dashed border-line bg-white p-6 text-muted">{emptyText}</p>
        ) : tab === "messages" ? (
          <ul className="flex flex-col gap-4">
            {(rows as Message[]).map((m) => (
              <li key={m.id}>
                <article aria-labelledby={`m-${m.id}`} className="flex flex-col gap-4 rounded-2xl border border-line bg-white p-6">
                  <header className="flex flex-wrap items-start justify-between gap-3">
                    <div className="flex flex-col gap-1">
                      <h2 id={`m-${m.id}`} className="font-display text-2xl font-bold">
                        {m.subject || "(No subject)"}
                      </h2>
                      <p className="text-sm text-muted">
                        <span className="font-semibold text-text">{m.name}</span> ·{" "}
                        <a href={`mailto:${m.email}`} className="break-all">
                          {m.email}
                        </a>
                        {m.phone ? (
                          <>
                            {" "}
                            · <a href={`tel:${m.phone.replace(/[^\d+]/g, "")}`}>{m.phone}</a>
                          </>
                        ) : null}
                      </p>
                    </div>
                    <div className="flex flex-col items-end gap-1 text-xs text-subtle">
                      <time dateTime={m.created_at}>{when(m.created_at)}</time>
                      <span className={m.handled ? "font-semibold text-muted" : "font-semibold text-[#b51d2b]"}>{m.handled ? "Handled" : "Open"}</span>
                    </div>
                  </header>
                  <p className="whitespace-pre-wrap break-words leading-relaxed text-text">{m.message}</p>
                  <div className="flex flex-wrap items-center gap-3">
                    <a
                      href={replyHref(m.email, m.subject)}
                      className="inline-flex min-h-10 items-center rounded-lg bg-ink px-4 text-sm font-semibold text-cream hover:text-cream"
                    >
                      Reply by email
                    </a>
                    <form action={setMessageHandled}>
                      <input type="hidden" name="id" value={m.id} />
                      <input type="hidden" name="handled" value={m.handled ? "false" : "true"} />
                      <button
                        type="submit"
                        className="min-h-10 rounded-lg border border-line px-4 text-sm font-semibold text-text hover:border-[#c91f32]"
                      >
                        {m.handled ? "Mark as open" : "Mark as handled"}
                      </button>
                    </form>
                  </div>
                </article>
              </li>
            ))}
          </ul>
        ) : (
          <ul className="flex flex-col gap-4">
            {(rows as Testimony[]).map((t) => (
              <li key={t.id}>
                <article aria-labelledby={`t-${t.id}`} className="flex flex-col gap-4 rounded-2xl border border-line bg-white p-6">
                  <header className="flex flex-wrap items-start justify-between gap-3">
                    <div className="flex flex-col gap-1">
                      <h2 id={`t-${t.id}`} className="font-display text-2xl font-bold">
                        {t.name}
                      </h2>
                      <p className="text-sm text-muted">
                        {[t.location, t.email].filter(Boolean).length ? (
                          <>
                            {t.location}
                            {t.location && t.email ? " · " : ""}
                            {t.email ? (
                              <a href={`mailto:${t.email}`} className="break-all">
                                {t.email}
                              </a>
                            ) : null}
                          </>
                        ) : (
                          "No location or email given"
                        )}
                      </p>
                    </div>
                    <time dateTime={t.created_at} className="text-xs text-subtle">
                      {when(t.created_at)}
                    </time>
                  </header>
                  <p className="whitespace-pre-wrap break-words leading-relaxed text-text">{t.text}</p>
                  <p className="text-xs text-subtle">
                    {t.consent ? "Agreed to have it shared" : "Did not agree to sharing"} ·{" "}
                    {t.sanity_id ? "Added to the Studio for approval" : "Not in the Studio yet — add it there to publish"}
                  </p>
                </article>
              </li>
            ))}
          </ul>
        )}

        {tab !== "readers" && tab !== "members" && pages > 1 && (
          <nav aria-label="Pages" className="flex items-center justify-between gap-4 text-sm">
            {page > 1 ? <Link href={href(tab, show, page - 1)}>← Newer</Link> : <span />}
            <span className="text-subtle">
              Page {page} of {pages}
            </span>
            {page < pages ? <Link href={href(tab, show, page + 1)}>Older →</Link> : <span />}
          </nav>
        )}

        <p className="text-xs text-subtle">Signed in as {member.email}. Only emails listed in TEAM_EMAILS can open this page.</p>
      </Container>
    </>
  );
}
