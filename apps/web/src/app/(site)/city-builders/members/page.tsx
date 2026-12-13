import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Container, Eyebrow } from "@dkcn/ui";
import { getCircleCommunityLink, getCircleMeetings, getCircleSettings, getCircleTraining, whatsappChatHref, youtubeId } from "@dkcn/content";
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

const empty = "rounded-2xl border border-dashed border-line bg-white p-6 text-muted";

/** Members only: active members (and the team, to check content). Never cached. */
export default async function CircleMembersPage({ searchParams }: { searchParams: Promise<{ sector?: string }> }) {
  if (!isSupabaseConfigured) return <AccountsComingSoon />;
  const user = await getCurrentUser();
  if (!user) redirect("/account/sign-in?next=/city-builders/members");
  const [{ member, endsAt }, team] = await Promise.all([getMyCircle(), getTeamMember()]);
  if (!endsAt && !team) redirect("/city-builders/join");

  const [training, meetings, community, settings, directory] = await Promise.all([
    getCircleTraining(),
    getCircleMeetings(),
    getCircleCommunityLink(),
    getCircleSettings(),
    getDirectory(),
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

  const nav = [
    { href: "#training", label: "Training" },
    { href: "#meetings", label: "Meetings" },
    { href: "#directory", label: "Member directory" },
    { href: "#community", label: "WhatsApp community" },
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
                Your membership is active until {longDate(endsAt)}.{" "}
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
        <Section id="training" eyebrow="Learn" title="Training">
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

        {reading.length > 0 && (
          <Section id="reading" eyebrow="Included with membership" title="Set reading">
            <p className="mb-5 max-w-2xl text-muted">Your membership opens every ebook in the DKCN library online.</p>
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
