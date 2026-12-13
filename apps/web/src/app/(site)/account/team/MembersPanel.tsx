import Link from "next/link";
import type { SupabaseClient } from "@supabase/supabase-js";
import { circleTierLabel, type CircleTier } from "@dkcn/content";
import { FormMessage } from "@/components/account/Field";
import { decideCircleApplication, giveCircleMembership, upgradeCircleByHand } from "./actions";

type Show = "pending" | "approved" | "declined";

type Row = {
  user_id: string;
  full_name: string;
  business_name: string;
  sector: string;
  town: string;
  whatsapp: string;
  wants_to_learn: string;
  can_offer: string;
  status: Show;
  tier: CircleTier;
  in_directory: boolean;
  decided_by: string | null;
  decided_at: string | null;
  decision_note: string | null;
  applied_at: string;
};

type Period = { user_id: string; starts_at: string; ends_at: string; source: "purchase" | "manual"; granted_by: string | null; tier: CircleTier };

const day = (iso: string) => new Date(iso).toLocaleDateString("en-GB", { dateStyle: "medium", timeZone: "Africa/Lusaka" });

const DONE: Record<string, string> = {
  approved: "Application approved. The applicant has been emailed a link to pay.",
  declined: "Application declined. The applicant has been told by email.",
  give: "Membership given. The member can open the members' area and the library now.",
  upgrade: "Membership moved up, with the same end date.",
};
const ERRORS: Record<string, string> = {
  decide: "The application couldn't be updated. Please try again.",
  give: "The membership couldn't be given. Please try again.",
  upgrade: "There was no running membership in a lower category to move up.",
};

const fieldClass = "min-h-11 rounded-lg border border-[#8f826b] bg-white px-3 text-[15px] text-text focus:border-gold";
const primary = "min-h-11 rounded-lg bg-gold px-5 font-semibold text-white hover:bg-gold-deep";
const secondary = "min-h-11 rounded-lg border border-line px-5 font-semibold text-text hover:border-gold-soft";

function Pill({ href, current, children }: { href: string; current: boolean; children: React.ReactNode }) {
  return (
    <Link
      href={href}
      aria-current={current ? "page" : undefined}
      className={
        current
          ? "inline-flex min-h-10 items-center rounded-full bg-ink px-4 text-sm font-semibold text-cream hover:text-cream"
          : "inline-flex min-h-10 items-center rounded-full border border-line bg-white px-4 text-sm font-semibold text-text hover:border-gold-soft hover:text-text"
      }
    >
      {children}
    </Link>
  );
}

/**
 * Team page, Members tab (City Builders' Circle): review applications
 * (approve → the applicant pays; decline with a note), give membership by
 * hand, and see who has joined. Every change is checked again in the actions.
 */
export async function MembersPanel({ db, show, done, error }: { db: SupabaseClient; show: Show; done?: string; error?: string }) {
  const [list, counts] = await Promise.all([
    db
      .from("circle_members")
      .select("*")
      .eq("status", show)
      .order(show === "pending" ? "applied_at" : "decided_at", { ascending: show === "pending" })
      .limit(100),
    db.from("circle_members").select("status"),
  ]);
  const rows = (list.data ?? []) as Row[];
  const count = (s: Show) => ((counts.data ?? []) as { status: Show }[]).filter((r) => r.status === s).length;

  const ids = rows.map((r) => r.user_id);
  const [{ data: periods }, emails] = await Promise.all([
    ids.length
      ? db.from("circle_periods").select("user_id, starts_at, ends_at, source, granted_by, tier").in("user_id", ids).order("ends_at", { ascending: false })
      : Promise.resolve({ data: [] as Period[] }),
    Promise.all(ids.map(async (id) => [id, (await db.auth.admin.getUserById(id)).data?.user?.email ?? null] as const)),
  ]);
  const emailOf = new Map(emails);
  const now = new Date().toISOString();
  const latest = new Map<string, Period>();
  ((periods ?? []) as Period[]).forEach((p) => {
    if (!latest.has(p.user_id)) latest.set(p.user_id, p);
  });

  const base = "/account/team?tab=members";
  return (
    <div className="flex flex-col gap-6">
      <nav aria-label="Filter applications" className="flex flex-wrap gap-2">
        <Pill href={base} current={show === "pending"}>
          To review ({count("pending")})
        </Pill>
        <Pill href={`${base}&show=approved`} current={show === "approved"}>
          Approved ({count("approved")})
        </Pill>
        <Pill href={`${base}&show=declined`} current={show === "declined"}>
          Declined ({count("declined")})
        </Pill>
      </nav>

      <FormMessage message={done ? DONE[done] : undefined} error={error ? ERRORS[error] : undefined} />
      {list.error && (
        <p role="alert" className="rounded-2xl border border-line bg-white p-6 text-text">
          The applications couldn&apos;t be loaded just now. Please refresh the page in a moment.
        </p>
      )}

      {rows.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-line bg-white p-6 text-muted">
          {show === "pending" ? "No applications waiting for review." : show === "approved" ? "No approved members yet." : "No declined applications."}
        </p>
      ) : (
        <ul className="flex flex-col gap-4">
          {rows.map((r) => {
            const p = latest.get(r.user_id);
            const active = p && p.ends_at > now;
            const email = emailOf.get(r.user_id);
            return (
              <li key={r.user_id}>
                <article aria-labelledby={`c-${r.user_id}`} className="flex flex-col gap-4 rounded-2xl border border-line bg-white p-6">
                  <header className="flex flex-wrap items-start justify-between gap-3">
                    <div className="flex flex-col gap-1">
                      <h2 id={`c-${r.user_id}`} className="font-display text-2xl font-bold">
                        {r.full_name}{" "}
                        <span className={`ml-1 align-middle rounded-full px-2.5 py-0.5 font-sans text-xs font-semibold ${r.tier === "premium" ? "bg-ink text-cream" : r.tier === "associate" ? "border border-line bg-white text-text" : "bg-sand text-text"}`}>
                          {circleTierLabel(r.tier)}
                        </span>
                      </h2>
                      <p className="text-sm text-muted">
                        <span className="font-semibold text-text">{r.business_name}</span> · {r.sector} · {r.town}
                        {email ? (
                          <>
                            {" · "}
                            <a href={`mailto:${email}`} className="break-all">
                              {email}
                            </a>
                          </>
                        ) : null}
                        {" · "}
                        <a href={`https://wa.me/${r.whatsapp.replace(/\D/g, "")}`} target="_blank" rel="noopener noreferrer">
                          {r.whatsapp}
                          <span className="sr-only"> on WhatsApp (opens in a new tab)</span>
                        </a>
                      </p>
                    </div>
                    <div className="flex flex-col items-end gap-1 text-xs text-subtle">
                      <span>Applied {day(r.applied_at)}</span>
                      {r.decided_at && (
                        <span>
                          {r.status === "approved" ? "Approved" : r.status === "declined" ? "Declined" : "Updated"} {day(r.decided_at)}
                          {r.decided_by ? ` by ${r.decided_by}` : ""}
                        </span>
                      )}
                    </div>
                  </header>

                  <dl className="grid gap-4 text-[15px] leading-relaxed sm:grid-cols-2">
                    <div>
                      <dt className="font-semibold text-text">Wants to learn</dt>
                      <dd className="whitespace-pre-wrap break-words text-muted">{r.wants_to_learn}</dd>
                    </div>
                    <div>
                      <dt className="font-semibold text-text">Can offer other members</dt>
                      <dd className="whitespace-pre-wrap break-words text-muted">{r.can_offer}</dd>
                    </div>
                  </dl>

                  {r.status === "approved" && (
                    <p className="text-sm text-muted">
                      {active
                        ? `${circleTierLabel(p.tier)} member until ${day(p.ends_at)} · ${p.source === "purchase" ? "paid online" : `given by ${p.granted_by ?? "the team"}`}`
                        : p
                          ? `Membership ended ${day(p.ends_at)}`
                          : "Approved, not paid yet"}
                      {" · "}
                      {r.in_directory ? "Listed in the directory" : "Not in the directory"}
                    </p>
                  )}
                  {r.status === "declined" && r.decision_note && <p className="text-sm text-muted">Note: {r.decision_note}</p>}

                  <div className="flex flex-col gap-4 border-t border-line pt-4">
                    {r.status !== "approved" && (
                      <form action={decideCircleApplication} className="flex flex-wrap items-end gap-3">
                        <input type="hidden" name="user" value={r.user_id} />
                        <input type="hidden" name="show" value={show} />
                        <label className="flex flex-col gap-1.5 text-sm font-semibold text-text">
                          Category
                          <select name="tier" defaultValue={r.tier} className={fieldClass}>
                            <option value="associate">Associate</option>
                            <option value="general">General</option>
                            <option value="premium">Premium</option>
                          </select>
                        </label>
                        <label className="flex min-w-60 flex-1 flex-col gap-1.5 text-sm font-semibold text-text">
                          Note to the applicant <span className="font-normal text-subtle">(optional, included in the email)</span>
                          <input name="note" maxLength={300} className={fieldClass} />
                        </label>
                        <button type="submit" name="decision" value="approved" className={primary}>
                          Approve
                        </button>
                        {r.status === "pending" && (
                          <button type="submit" name="decision" value="declined" className={secondary}>
                            Decline
                          </button>
                        )}
                      </form>
                    )}
                    <form action={giveCircleMembership} className="flex flex-wrap items-end gap-3">
                      <input type="hidden" name="user" value={r.user_id} />
                      <input type="hidden" name="show" value={show} />
                      <label className="flex flex-col gap-1.5 text-sm font-semibold text-text">
                        Category
                        <select name="tier" defaultValue={r.tier} className={fieldClass}>
                          <option value="associate">Associate</option>
                          <option value="general">General</option>
                          <option value="premium">Premium</option>
                        </select>
                      </label>
                      <label className="flex flex-col gap-1.5 text-sm font-semibold text-text">
                        Give membership
                        <select name="months" defaultValue="12" className={fieldClass}>
                          <option value="1">1 month</option>
                          <option value="3">3 months</option>
                          <option value="6">6 months</option>
                          <option value="12">12 months</option>
                        </select>
                      </label>
                      <label className="flex min-w-60 flex-1 flex-col gap-1.5 text-sm font-semibold text-text">
                        Note <span className="font-normal text-subtle">(payment reference, or &quot;free&quot;)</span>
                        <input name="note" maxLength={300} className={fieldClass} />
                      </label>
                      <button type="submit" className={secondary}>
                        {r.status === "approved" ? (active ? "Add time" : "Give membership") : "Approve and give membership"}
                      </button>
                    </form>
                    {active && p.tier !== "premium" && (
                      <form action={upgradeCircleByHand} className="flex flex-wrap items-end gap-3">
                        <input type="hidden" name="user" value={r.user_id} />
                        <label className="flex flex-col gap-1.5 text-sm font-semibold text-text">
                          Move up to
                          <select name="target" defaultValue="premium" className={fieldClass}>
                            {p.tier === "associate" && <option value="general">General</option>}
                            <option value="premium">Premium</option>
                          </select>
                        </label>
                        <button type="submit" className={secondary}>
                          Move up (same end date)
                        </button>
                        <span className="text-sm text-muted">For a difference paid another way.</span>
                      </form>
                    )}
                  </div>
                </article>
              </li>
            );
          })}
        </ul>
      )}
      <p className="text-xs text-subtle">
        Approving sends the applicant a link to pay for the category chosen. Giving membership sets the category for later renewals too. A paid or given membership opens the members&apos; area for the same time, and the library (whole library for General and Premium; the books chosen in the Studio for Associates). Showing the
        latest 100 in each list.
      </p>
    </div>
  );
}
