import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { Container, Eyebrow, buttonClasses } from "@dkcn/ui";
import { isSanityConfigured } from "@dkcn/content";
import { AccountsComingSoon } from "@/components/account/AuthCard";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { getAdminClient, isAdminConfigured } from "@/lib/supabase/admin";
import { getCurrentUser } from "@/lib/supabase/server";
import { getTeamMember, isTeamConfigured } from "@/lib/team";
import { isEmailConfigured } from "@/lib/email";
import { isPaymentsConfigured } from "@/lib/payments/flutterwave";
import { isDownloadConfigured } from "@/lib/ebooks/links";

export const metadata: Metadata = { title: "Admin", robots: { index: false } };

/**
 * One place for the team: links into the Studio (content), the team inbox
 * (messages, testimonies, readers) and what is still to be connected. Same
 * access as the team inbox: confirmed emails in TEAM_EMAILS.
 */

type Item = { title: string; text: string; href: string };

// Studio addresses: /studio/<tool>, sections /studio/structure/<id> (ids set in sanity/structure.ts).
const content: Item[] = [
  { title: "Bookstore", text: "Books, covers, prices, order links, ebook prices and “On the site” (shown, coming soon, hidden).", href: "/studio/structure/book" },
  { title: "Import books", text: "Bring in the catalogue and covers, then a book’s chapters once it is converted.", href: "/studio/import" },
  { title: "Upload manuscript", text: "Load a book’s chapters from its Word (.docx) file: choose the book, upload, check the parts, import.", href: "/studio/upload-manuscript" },
  { title: "Book chapters", text: "Chapters of books outside the DKSE series, book by book.", href: "/studio/structure/bookChapters" },
  { title: "DKSE", text: "Volumes and their chapters, daily keys and wisdom quotes.", href: "/studio/structure/dkse" },
  { title: "Daily keys", text: "Add wisdom quotes and schedule the daily keys.", href: "/studio/daily-keys" },
  { title: "Watch and Divine Keys Media", text: "Episodes: Moments of Wisdom, teaching, Music and Live Worship.", href: "/studio/structure/watch" },
  { title: "Site settings", text: "Library prices and the 7-day pass, social links, WhatsApp number, home page photo, giving amounts.", href: "/studio/structure/siteSettings" },
  { title: "Articles", text: "Articles shown under Read.", href: "/studio/structure/article" },
  { title: "Missions", text: "Mission areas and stories.", href: "/studio/structure/missions" },
  { title: "Testimonies", text: "Testimonies published on the site.", href: "/studio/structure/testimony" },
  { title: "City Builders' Circle", text: "Associate, General and Premium prices, benefits, books for Associates, page wording, set reading, WhatsApp link, lessons and materials, meetings, conferences and seminars, Premium opportunities (four areas).", href: "/studio/structure/circle" },
  { title: "Pages", text: "Other pages, such as the Statement of Faith.", href: "/studio/structure/page" },
];

function Card({ item, external }: { item: Item; external?: boolean }) {
  return (
    <li>
      <a
        href={item.href}
        {...(external ? { target: "_blank", rel: "noopener" } : {})}
        className="flex h-full flex-col gap-1 rounded-sm border border-line bg-white p-5 text-text hover:border-gold hover:text-text"
      >
        <span className="font-semibold">
          {item.title}
          {external && <span className="sr-only"> (opens in a new tab)</span>}
        </span>
        <span className="text-sm text-muted">{item.text}</span>
      </a>
    </li>
  );
}

export default async function AdminPage() {
  if (!isSupabaseConfigured) return <AccountsComingSoon />;
  if (!(await getCurrentUser())) redirect("/account/sign-in?next=/admin");
  // Not on the team: behave as if the page doesn't exist.
  const member = await getTeamMember();
  if (!member) notFound();

  const db = getAdminClient();
  const [openMessages, newTestimonies, pendingApplications] = db
    ? await Promise.all([
        db.from("contact_messages").select("id", { count: "exact", head: true }).eq("handled", false),
        db.from("testimony_submissions").select("id", { count: "exact", head: true }),
        db.from("circle_members").select("user_id", { count: "exact", head: true }).eq("status", "pending"),
      ]).then((r) => r.map((x) => (x.error ? null : (x.count ?? 0))))
    : [null, null, null];

  const count = (n: number | null, one: string, many: string) => (n == null ? "" : ` · ${n} ${n === 1 ? one : many}`);
  const inbox: Item[] = [
    { title: `Messages${count(openMessages, "open", "open")}`, text: "Contact form and Divine Keys Media enquiries: reply and mark handled.", href: "/account/team" },
    { title: `Testimonies${count(newTestimonies, "received", "received")}`, text: "Testimonies sent through the site.", href: "/account/team?tab=testimonies" },
    { title: "Readers", text: "Find a reader by email; give library access or an ebook; add downloads.", href: "/account/team?tab=readers" },
    {
      title: `City Builders${count(pendingApplications, "to review", "to review")}`,
      text: "City Builders' Circle applications: approve or decline, give membership, see who has joined.",
      href: "/account/team?tab=members",
    },
  ];

  const setup: { label: string; ok: boolean; note: string }[] = [
    { label: "Content (Sanity)", ok: isSanityConfigured, note: "Studio and all content" },
    { label: "Accounts and forms (Supabase secret key)", ok: isAdminConfigured, note: "SUPABASE_SECRET_KEY" },
    { label: "Team members", ok: isTeamConfigured, note: "TEAM_EMAILS" },
    { label: "Email", ok: isEmailConfigured, note: "RESEND_API_KEY and EMAIL_FROM: receipts, reminders, sign-up emails" },
    { label: "Online payments", ok: isPaymentsConfigured, note: "FLW_SECRET_KEY and FLW_WEBHOOK_HASH: giving, subscriptions, ebooks, City Builders' Circle" },
    { label: "Ebook downloads", ok: isDownloadConfigured(), note: "EBOOK_LINK_SECRET (or the Supabase secret key)" },
    { label: "Daily reminders", ok: Boolean(process.env.CRON_SECRET), note: "CRON_SECRET" },
    {
      label: "Private content (Sanity read token)",
      ok: Boolean(process.env.SANITY_API_READ_TOKEN),
      note: "SANITY_API_READ_TOKEN, then set the dataset to Private: keeps Premium opportunities, lessons and subscriber chapters out of the public API",
    },
  ];

  return (
    <>
      <section className="bg-ink text-cream">
        <Container className="flex flex-wrap items-end justify-between gap-6 py-14">
          <div className="flex flex-col gap-3">
            <Eyebrow tone="light">Team</Eyebrow>
            <h1 className="font-display text-4xl font-semibold sm:text-5xl">Admin</h1>
            <p className="text-cream-muted">Signed in as {member.email}</p>
          </div>
          <a href="/studio" target="_blank" rel="noopener" className="inline-flex min-h-11 items-center rounded-sm bg-gold-pale px-5 text-sm font-semibold text-ink hover:text-ink">
            Open the Studio<span className="sr-only"> (opens in a new tab)</span>
          </a>
        </Container>
      </section>
      <Container className="flex flex-col gap-14 py-14">
        <section aria-labelledby="content-heading" className="flex flex-col gap-4">
          <div className="flex flex-col gap-1">
            <h2 id="content-heading" className="font-display text-3xl font-semibold">Content</h2>
            <p className="text-muted">Opens the Studio in a new tab. The Studio asks you to sign in with your Sanity account the first time.</p>
          </div>
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {content.map((c) => (
              <Card key={c.href} item={c} external />
            ))}
          </ul>
        </section>
        <section aria-labelledby="inbox-heading" className="flex flex-col gap-4">
          <h2 id="inbox-heading" className="font-display text-3xl font-semibold">Team inbox</h2>
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {inbox.map((c) => (
              <Card key={c.href} item={c} />
            ))}
          </ul>
        </section>
        <section aria-labelledby="setup-heading" className="flex flex-col gap-4">
          <div className="flex flex-col gap-1">
            <h2 id="setup-heading" className="font-display text-3xl font-semibold">Site setup</h2>
            <p className="text-muted">What is connected. Keys are added in Vercel, then the site is redeployed.</p>
          </div>
          <ul className="divide-y divide-line rounded-sm border border-line bg-white">
            {setup.map((s) => (
              <li key={s.label} className="flex flex-wrap items-baseline justify-between gap-2 px-5 py-3">
                <span className="font-semibold">{s.label}</span>
                <span className="flex items-baseline gap-3 text-sm">
                  <span className="text-muted">{s.note}</span>
                  <span className={s.ok ? "font-semibold text-green-800" : "font-semibold text-gold-deep"}>{s.ok ? "Connected" : "Not yet"}</span>
                </span>
              </li>
            ))}
          </ul>
        </section>
        <p>
          <Link href="/account" className={buttonClasses("outline-dark")}>
            Back to my account
          </Link>
        </p>
      </Container>
    </>
  );
}
