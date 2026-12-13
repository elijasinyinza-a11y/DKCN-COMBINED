import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Container, Eyebrow } from "@dkcn/ui";
import {
  circleTierLabel,
  getCircleCommunityLink,
  getCircleEvents,
  getCircleMeetings,
  getCircleOpportunities,
  getCircleSettings,
  getCircleTraining,
  opportunityActivityTitle,
  opportunityArea,
  OPPORTUNITY_AREAS,
  whatsappChatHref,
  youtubeId,
  type CircleEvent,
  type CircleOpportunity,
} from "@dkcn/content";
import { AccountsComingSoon } from "@/components/account/AuthCard";
import { Button } from "@/components/Button";
import { YouTubeEmbed } from "@/components/cms/YouTubeEmbed";
import { RichText } from "@/components/cms/RichText";
import { BookGrid } from "@/components/cms/BookCard";
import { CircleProfileForm } from "@/components/circle/CircleForms";
import { getMyCircle } from "@/lib/circle/access";
import { getAdminClient } from "@/lib/supabase/admin";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { getCurrentUser } from "@/lib/supabase/server";
import { getTeamMember } from "@/lib/team";

export const metadata: Metadata = { title: "Members' area · City Builders' Circle", robots: { index: false } };

type DirectoryRow = { user_id: string; full_name: string; business_name: string; sector: string; town: string; whatsapp: string; can_offer: string };

const longDate = (iso: string) => new Date(iso).toLocaleDateString("en-GB", { dateStyle: "long", timeZone: "Africa/Lusaka" });
const meetingTime = (iso: string) =>
  new Date(iso).toLocaleString("en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric", hour: "2-digit", minute: "2-digit", timeZone: "Africa/Lusaka" });

/** Members whose profile is in the directory and whose membership is running now. Read by the server only. */
async function getDirectory(): Promise<DirectoryRow[]> {
  const db = getAdminClient();
  if (!db) return [];
  const now = new Date().toISOString();
  const [{ data: periods }, { data: rows, error }] = await Promise.all([
    db.from("circle_periods").select("user_id").lte("starts_at", now).gt("ends_at", now).limit(5000),
    db
      .from("circle_members")
      .select("user_id, full_name, business_name, sector, town, whatsapp, can_offer")
      .eq("status", "approved")
      .eq("in_directory", true)
      .order("business_name", { ascending: true })
      .limit(1000),
  ]);
  if (error) console.error("[circle] directory failed", error.message);
  const active = new Set((periods ?? []).map((p: { user_id: string }) => p.user_id));
  return ((rows ?? []) as DirectoryRow[]).filter((r) => active.has(r.user_id));
}

function Section({ id, eyebrow, title, children }: { id: string; eyebrow?: string; title: string; children: React.ReactNode }) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className="scroll-mt-28">
      {eyebrow && <Eyebrow>{eyebrow}</Eyebrow>}
      <h2 id={`${id}-title`} className="mb-5 mt-1 font-display text-4xl font-semibold">
        {title}
      </h2>
      {children}
    </section>
  );
}

const EVENT_KIND: Record<string, string> = { conference: "Conference", seminar: "Seminar", workshop: "Workshop", other: "Event" };

const fileSize = (bytes: number) => (bytes >= 1024 * 1024 ? `${(bytes / 1024 / 1024).toFixed(1)} MB` : `${Math.max(1, Math.round(bytes / 1024))} KB`);

/** `discounts`: which members' discount applies; Associates have none (owner, 13 Dec 2026). */
function EventCard({ e, discounts }: { e: CircleEvent; discounts: "general" | "premium" | "none" }) {
  const discount = discounts === "none" ? null : discounts === "premium" && e.premiumDiscount ? e.premiumDiscount : e.generalDiscount;
  const start = new Date(e.startsAt);
  const end = e.endsAt ? new Date(e.endsAt) : null;
  const sameDay = end && start.toLocaleDateString("en-CA", { timeZone: "Africa/Lusaka" }) === end.toLocaleDateString("en-CA", { timeZone: "Africa/Lusaka" });
  return (
    <li className="flex flex-col gap-2 rounded-2xl border border-line bg-white p-6">
      <span className="text-xs font-semibold uppercase tracking-[0.15em] text-gold-deep">{EVENT_KIND[e.kind] ?? "Event"}</span>
      <span className="font-display text-2xl font-bold leading-tight text-text">{e.title}</span>
      <span className="text-sm text-muted">
        <time dateTime={e.startsAt}>{longDate(e.startsAt)}</time>
        {end && !sameDay ? (
          <>
            {" – "}
            <time dateTime={e.endsAt}>{longDate(e.endsAt!)}</time>
          </>
        ) : null}
        {e.place ? ` · ${e.place}` : ""}
      </span>
      {e.summary && <p className="text-[15px] leading-relaxed text-muted">{e.summary}</p>}
      {discounts === "none" && (e.generalDiscount || e.premiumDiscount) ? (
        <p className="text-sm text-muted">General and Premium members get a discount on this event.</p>
      ) : null}
      {discount && (
        <p className="rounded-lg bg-[#fbf3e2] px-3 py-2 text-[15px] text-text">
          <strong>Members&apos; discount: </strong>
          {discount}
          {e.howToClaim ? <span className="block text-sm text-muted">{e.howToClaim}</span> : null}
        </p>
      )}
      {e.infoUrl && (
        <a href={e.infoUrl} target="_blank" rel="noopener noreferrer" className="mt-auto font-semibold">
          Details and registration<span className="sr-only"> for {e.title} (opens in a new tab)</span>
        </a>
      )}
    </li>
  );
}

const empty = "rounded-2xl border border-dashed border-line bg-white p-6 text-muted";

/** Members only: active members (and the team, to check content). Never cached. */
export default async function CircleMembersPage({ searchParams }: { searchParams: Promise<{ sector?: string }> }) {
  if (!isSupabaseConfigured) return <AccountsComingSoon />;
  const user = await getCurrentUser();
  if (!user) redirect("/account/sign-in?next=/city-builders/members");
  const [{ member, endsAt, tier }, team] = await Promise.all([getMyCircle(), getTeamMember()]);
  if (!endsAt && !team) redirect("/city-builders/join");
  // Premium-only content is fetched only for Premium members (and the team).
  const premium = tier === "premium" || !!team;
  // Associates: books chosen in the Studio instead of the whole library, no conference discounts.
  const associate = tier === "associate" && !team;

  const [training, meetings, community, settings, directory, events, opportunities] = await Promise.all([
    getCircleTraining(),
    getCircleMeetings(),
    getCircleCommunityLink(),
    getCircleSettings(),
    getDirectory(),
    getCircleEvents(),
    premium ? getCircleOpportunities() : Promise.resolve([] as CircleOpportunity[]),
  ]);

  const now = Date.now();
  // A meeting stays "upcoming" until three hours after it starts, so the join link works during it.
  const upcoming = meetings.filter((m) => new Date(m.startsAt).getTime() + 3 * 60 * 60 * 1000 > now).reverse();
  const past = meetings.filter((m) => new Date(m.startsAt).getTime() + 3 * 60 * 60 * 1000 <= now);
  const sp = await searchParams;
  const sectors = [...new Set(directory.map((d) => d.sector.trim()))].sort((a, b) => a.localeCompare(b));
  const sector = sp.sector && sectors.includes(sp.sector) ? sp.sector : null;
  const shown = sector ? directory.filter((d) => d.sector.trim() === sector) : directory;
  const reading = settings.setReading ?? [];
  const associateBooks = settings.associateBooks ?? [];
  const byArea = OPPORTUNITY_AREAS.map((area) => ({ area, items: opportunities.filter((o) => opportunityArea(o.kind).kind === area.kind) }));

  const nav = [
    { href: "#training", label: "Training" },
    { href: "#meetings", label: "Meetings" },
    { href: "#events", label: "Conferences and seminars" },
    { href: "#opportunities", label: "Opportunities" },
    { href: "#directory", label: "Member directory" },
    { href: "#community", label: "WhatsApp community" },
    ...(associate || (team && associateBooks.length) ? [{ href: "#library", label: "Your library books" }] : []),
    ...(reading.length ? [{ href: "#reading", label: "Set reading" }] : []),
    ...(member?.status === "approved" ? [{ href: "#profile", label: "My profile" }] : []),
  ];

  return (
    <>
      <section className="bg-ink text-cream">
        <Container className="flex flex-col gap-3 py-14">
          <Eyebrow tone="light">City Builders&apos; Circle</Eyebrow>
          <h1 className="font-display text-4xl font-semibold sm:text-5xl">Members&apos; area</h1>
          <p className="text-cream-muted">
            {endsAt ? (
              <>
                {circleTierLabel(tier ?? "general")} member until {longDate(endsAt)}.{" "}
                <Link href="/city-builders/join" className="font-semibold text-gold-pale hover:text-cream">
                  Renew
                </Link>
              </>
            ) : (
              "You're viewing the members' area as a team member."
            )}
          </p>
          <nav aria-label="Members' area sections" className="mt-3 flex flex-wrap gap-2">
            {nav.map((n) => (
              <a key={n.href} href={n.href} className="inline-flex min-h-10 items-center rounded-full border border-ink-line px-4 text-sm font-semibold text-cream hover:bg-white/5 hover:text-cream">
                {n.label}
              </a>
            ))}
          </nav>
        </Container>
      </section>

      <Container className="flex flex-col gap-16 py-14">
        <Section id="training" eyebrow="Learn" title="Training and learning materials">
          {training.length ? (
            <div className="flex flex-col gap-10">
              {training.map((track) => (
                <section key={track._id} aria-labelledby={`track-${track._id}`} className="flex flex-col gap-4">
                  <div>
                    <h3 id={`track-${track._id}`} className="font-display text-2xl font-bold">
                      {track.title}
                    </h3>
                    {track.summary && <p className="mt-1 max-w-2xl text-muted">{track.summary}</p>}
                  </div>
                  <ol className="flex flex-col gap-3">
                    {track.lessons.map((lesson, i) => (
                      <li key={lesson._id}>
                        <details className="group rounded-2xl border border-line bg-white open:border-gold-soft">
                          <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 rounded-2xl px-5 py-3 [&::-webkit-details-marker]:hidden">
                            <span className="flex flex-col">
                              <span className="text-xs font-semibold text-gold-deep">Lesson {i + 1}{lesson.duration ? ` · ${lesson.duration}` : ""}</span>
                              <span className="font-semibold text-text">{lesson.title}</span>
                            </span>
                            <span aria-hidden="true" className="text-gold-deep transition group-open:rotate-45">
                              +
                            </span>
                          </summary>
                          <div className="flex flex-col gap-4 px-5 pb-5">
                            <YouTubeEmbed url={lesson.videoUrl} title={lesson.title} />
                            {lesson.summary && <p className="leading-relaxed text-muted">{lesson.summary}</p>}
                            {lesson.notes?.length ? <RichText value={lesson.notes} /> : null}
                            {lesson.files?.length ? (
                              <div>
                                <h4 className="mb-2 text-sm font-semibold text-text">Learning materials</h4>
                                <ul className="flex flex-col gap-1.5">
                                  {lesson.files.map((f) => (
                                    <li key={f._key}>
                                      <a href={`${f.url}?dl=`} className="font-semibold">
                                        {f.title}
                                      </a>
                                      <span className="text-sm text-subtle">
                                        {" "}
                                        ({[f.extension?.toUpperCase(), f.size ? fileSize(f.size) : null].filter(Boolean).join(", ")})
                                      </span>
                                    </li>
                                  ))}
                                </ul>
                              </div>
                            ) : null}
                            {lesson.reading && (
                              <p className="text-[15px] text-muted">
                                Read with this lesson:{" "}
                                <Link href={`/bookstore/${lesson.reading.slug}`} className="font-semibold">
                                  {lesson.reading.title}
                                </Link>
                              </p>
                            )}
                          </div>
                        </details>
                      </li>
                    ))}
                  </ol>
                </section>
              ))}
            </div>
          ) : (
            <p className={empty}>Training coming soon. The first lessons will appear here.</p>
          )}
        </Section>

        <Section id="meetings" eyebrow="Meet" title="Meetings">
          <div className="flex flex-col gap-8">
            <div>
              <h3 className="mb-3 font-display text-2xl font-bold">Coming up</h3>
              {upcoming.length ? (
                <ul className="flex flex-col gap-3">
                  {upcoming.map((m) => (
                    <li key={m._id} className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-line bg-white p-5">
                      <div className="flex flex-col gap-1">
                        <span className="font-semibold text-text">{m.title}</span>
                        <time dateTime={m.startsAt} className="text-sm text-muted">
                          {meetingTime(m.startsAt)} (Zambia time)
                        </time>
                        {m.summary && <span className="text-[15px] text-muted">{m.summary}</span>}
                      </div>
                      {m.joinUrl ? (
                        <a
                          href={m.joinUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex min-h-11 items-center rounded-lg bg-gold px-5 font-semibold text-white hover:bg-gold-deep hover:text-white"
                        >
                          Join the meeting<span className="sr-only"> (opens in a new tab)</span>
                        </a>
                      ) : (
                        <span className="text-sm text-subtle">Link to join coming soon</span>
                      )}
                    </li>
                  ))}
                </ul>
              ) : (
                <p className={empty}>The next meeting will be announced here.</p>
              )}
            </div>
            {past.length > 0 && (
              <div>
                <h3 className="mb-3 font-display text-2xl font-bold">Past meetings</h3>
                <ul className="grid gap-6 sm:grid-cols-2">
                  {past.map((m) => (
                    <li key={m._id} className="flex flex-col gap-3 rounded-2xl border border-line bg-white p-5">
                      <div className="flex flex-col gap-1">
                        <span className="font-semibold text-text">{m.title}</span>
                        <time dateTime={m.startsAt} className="text-sm text-muted">
                          {longDate(m.startsAt)}
                        </time>
                      </div>
                      {youtubeId(m.recordingUrl) ? <YouTubeEmbed url={m.recordingUrl} title={`Recording: ${m.title}`} /> : <span className="text-sm text-subtle">No recording yet.</span>}
                      {m.summary && <p className="text-[15px] text-muted">{m.summary}</p>}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </Section>

        <Section id="events" eyebrow={associate ? "Events" : "Discounts for members"} title="Conferences and seminars">
          {associate && (
            <p className="mb-5 max-w-2xl text-muted">
              Members&apos; discounts on conferences and seminars come with General and Premium membership.{" "}
              <Link href="/city-builders/join" className="font-semibold">
                Move up by paying the difference
              </Link>
              .
            </p>
          )}
          {events.length ? (
            <ul className="grid gap-4 md:grid-cols-2">
              {events.map((e) => (
                <EventCard key={e._id} e={e} discounts={associate ? "none" : tier === "premium" ? "premium" : "general"} />
              ))}
            </ul>
          ) : (
            <p className={empty}>Coming conferences and seminars, with members&apos; discounts, will be listed here.</p>
          )}
        </Section>

        <Section id="opportunities" eyebrow="Premium members" title="Business opportunities">
          {!premium ? (
            <div className="flex max-w-2xl flex-col items-start gap-4 rounded-2xl border border-gold-soft bg-white p-6">
              <p className="text-muted">Premium members get opportunities in four areas:</p>
              <ul className="flex list-disc flex-col gap-1.5 pl-5 text-[15px] leading-relaxed text-muted">
                {OPPORTUNITY_AREAS.map((a) => (
                  <li key={a.kind}>
                    <strong className="text-text">{a.title}:</strong> {a.summary.charAt(0).toLowerCase() + a.summary.slice(1)}
                  </li>
                ))}
              </ul>
              <p className="text-muted">Move up to Premium during your year by paying the difference, and they open straight away.</p>
              <Button href="/city-builders/join">Upgrade to Premium</Button>
            </div>
          ) : (
            <div className="flex flex-col gap-10">
              <nav aria-label="Opportunity areas" className="flex flex-wrap gap-2">
                {byArea.map(({ area, items }) => (
                  <a
                    key={area.kind}
                    href={`#opp-${area.kind}`}
                    className="inline-flex min-h-10 items-center rounded-full border border-line bg-white px-4 text-sm font-semibold text-text hover:border-gold-soft hover:text-text"
                  >
                    {area.title} ({items.length})
                  </a>
                ))}
              </nav>
              {byArea.map(({ area, items }) => (
                <section key={area.kind} id={`opp-${area.kind}`} aria-labelledby={`opp-${area.kind}-title`} className="flex scroll-mt-28 flex-col gap-4">
                  <div>
                    <h3 id={`opp-${area.kind}-title`} className="font-display text-2xl font-bold">
                      {area.title}
                    </h3>
                    <p className="mt-1 max-w-2xl text-muted">{area.summary}</p>
                  </div>
                  {items.length ? (
                    <ul className="flex flex-col gap-4">
                      {items.map((o) => (
                        <li key={o._id}>
                          <article aria-labelledby={`o-${o._id}`} className="flex flex-col gap-3 rounded-2xl border border-line bg-white p-6">
                            <p className="text-xs font-semibold uppercase tracking-[0.15em] text-gold-deep">
                              {opportunityActivityTitle(o.kind, o.activity) ?? area.title} · Posted {longDate(o.postedOn)}
                              {o.closesOn ? ` · Closes ${longDate(o.closesOn)}` : ""}
                            </p>
                            <h4 id={`o-${o._id}`} className="font-display text-2xl font-bold">
                              {o.title}
                            </h4>
                            <p className="leading-relaxed text-muted">{o.summary}</p>
                            {(o.body?.length || o.howToRespond || o.link) && (
                              <details className="group">
                                <summary className="cursor-pointer font-semibold text-gold-deep">Details and how to respond</summary>
                                <div className="mt-3 flex flex-col gap-3">
                                  {o.body?.length ? <RichText value={o.body} /> : null}
                                  {o.howToRespond && (
                                    <p className="whitespace-pre-line text-[15px] leading-relaxed text-text">
                                      <strong>How to respond: </strong>
                                      {o.howToRespond}
                                    </p>
                                  )}
                                  {o.link && (
                                    <a href={o.link} target="_blank" rel="noopener noreferrer" className="font-semibold">
                                      More information<span className="sr-only"> about {o.title} (opens in a new tab)</span>
                                    </a>
                                  )}
                                </div>
                              </details>
                            )}
                          </article>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className={empty}>Nothing posted in this area at the moment.</p>
                  )}
                </section>
              ))}
              <p className="max-w-2xl text-sm text-subtle">Shared with Premium members only. Please keep the details within the Circle.</p>
            </div>
          )}
        </Section>

        <Section id="directory" eyebrow="Connect" title="Member directory">
          <p className="mb-5 max-w-2xl text-muted">
            Members who chose to be listed. Only members can see this page.
            {member?.status === "approved" && !member.in_directory ? (
              <>
                {" "}
                You&apos;re not listed yet —{" "}
                <a href="#profile" className="font-semibold">
                  turn it on in your profile
                </a>
                .
              </>
            ) : null}
          </p>
          {sectors.length > 1 && (
            <nav aria-label="Filter by sector" className="mb-5 flex flex-wrap gap-2">
              {[null, ...sectors].map((s) => {
                const current = s === sector;
                return (
                  <Link
                    key={s ?? "all"}
                    href={s ? `/city-builders/members?sector=${encodeURIComponent(s)}#directory` : "/city-builders/members#directory"}
                    aria-current={current ? "page" : undefined}
                    className={
                      current
                        ? "inline-flex min-h-10 items-center rounded-full bg-ink px-4 text-sm font-semibold text-cream hover:text-cream"
                        : "inline-flex min-h-10 items-center rounded-full border border-line bg-white px-4 text-sm font-semibold text-text hover:border-gold-soft hover:text-text"
                    }
                  >
                    {s ?? "All sectors"}
                  </Link>
                );
              })}
            </nav>
          )}
          {shown.length ? (
            <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {shown.map((d) => {
                const chat = whatsappChatHref(d.whatsapp, `Hello ${d.full_name.split(" ")[0]}, I found you in the City Builders' Circle directory. `);
                return (
                  <li key={d.user_id} className="flex flex-col gap-2 rounded-2xl border border-line bg-white p-6">
                    <span className="font-display text-2xl font-bold leading-tight text-text">{d.business_name}</span>
                    <span className="text-sm text-muted">
                      {d.full_name} · {d.sector} · {d.town}
                    </span>
                    <p className="whitespace-pre-line text-[15px] leading-relaxed text-muted">
                      <span className="font-semibold text-text">Offers: </span>
                      {d.can_offer}
                    </p>
                    {chat && d.user_id !== user.id && (
                      <a
                        href={chat}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-auto inline-flex min-h-11 items-center justify-center rounded-lg border border-[#8f826b] px-4 text-sm font-semibold text-text hover:border-gold hover:text-text"
                      >
                        Message on WhatsApp<span className="sr-only"> {d.full_name} (opens in a new tab)</span>
                      </a>
                    )}
                  </li>
                );
              })}
            </ul>
          ) : (
            <p className={empty}>No members are listed yet.</p>
          )}
        </Section>

        <Section id="community" eyebrow="Stay in touch" title="Members' WhatsApp community">
          {community ? (
            <div className="flex max-w-2xl flex-col items-start gap-4">
              <p className="text-muted">Join the members&apos; WhatsApp community to keep in touch between meetings. Please keep the link to members.</p>
              <a
                href={community}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-11 items-center rounded-lg bg-gold px-5 font-semibold text-white hover:bg-gold-deep hover:text-white"
              >
                Join the WhatsApp community<span className="sr-only"> (opens in a new tab)</span>
              </a>
            </div>
          ) : (
            <p className={empty}>The link to the members&apos; WhatsApp community will appear here soon.</p>
          )}
        </Section>

        {(associate || (team && associateBooks.length > 0)) && (
          <Section id="library" eyebrow="Associate membership" title="Your library books">
            <p className="mb-5 max-w-2xl text-muted">
              {team && !associate ? "Books Associate members can read in full online. " : "Associate membership opens these books in full online. "}
              Other books open at the introduction and chapter 1; the whole library comes with General and Premium membership.
            </p>
            {associateBooks.length ? <BookGrid books={associateBooks} /> : <p className={empty}>The books for Associate members will be listed here soon.</p>}
          </Section>
        )}

        {reading.length > 0 && (
          <Section id="reading" eyebrow={associate ? "Recommended" : "Included with membership"} title="Set reading">
            <p className="mb-5 max-w-2xl text-muted">
              {associate ? "Books members are encouraged to read. Those in your library books open in full online." : "Your membership opens every ebook in the DKCN library online."}
            </p>
            <BookGrid books={reading} />
            <div className="mt-6">
              <Button href="/read/volumes" variant="outline-dark">
                Browse the library
              </Button>
            </div>
          </Section>
        )}

        {member?.status === "approved" && (
          <Section id="profile" eyebrow="You" title="My profile">
            <div className="max-w-2xl rounded-2xl border border-line bg-white p-6 sm:p-9">
              <CircleProfileForm initial={member} />
            </div>
          </Section>
        )}
      </Container>
    </>
  );
}
