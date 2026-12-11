# Divine Keys Christian Network (DKCN)

The DKCN platform: website, Divine Keys for Spiritual Exploits (DKSE), and later the mobile app — in one repository.

*Demonstrating Kingdom Reality.*

## Structure

```
apps/
  web/            DKCN website (Next.js App Router) — includes DKSE under /read
                  and the content editor (Sanity Studio) at /studio
packages/
  ui/             Shared design tokens (colours, fonts) and components
  content/        Site data, Sanity client and content queries (with placeholders when the CMS isn't connected)
  config/         Shared TypeScript settings
supabase/
  migrations/     Database tables and security rules for accounts
```

A future `apps/mobile` (Expo) will reuse `ui` and `content`.

## Run locally

Requires Node 20+ and pnpm (`corepack enable`).

```bash
pnpm install
pnpm dev          # http://localhost:3000
pnpm build        # production build of every app
pnpm typecheck
```

## Deploy on Vercel

1. In Vercel, **Add New → Project** and import this GitHub repository.
2. Set **Root Directory** to `apps/web`. Vercel detects Next.js, pnpm and Turborepo automatically.
3. Add the environment variables from `apps/web/.env.example` (see *Connect the CMS* below for the Sanity values).
4. Deploy. After that, every push to `main` goes live and every pull request gets a preview link.

## Connect the CMS (Sanity)

The site runs without Sanity (it shows placeholder content), so connect it whenever you're ready.

1. **Create the project.** Sign in at [sanity.io/manage](https://www.sanity.io/manage), create a project named *DKCN* (the free plan is enough to start), and keep the default `production` dataset. Copy the **Project ID**.
2. **Allow the website to talk to Sanity.** In the project, open **API → CORS origins** and add, each with *Allow credentials* ticked:
   - `http://localhost:3000`
   - your Vercel address (e.g. `https://dkcn-combined.vercel.app`) and, later, your own domain
3. **Add the environment variables** in Vercel (*Project → Settings → Environment Variables*) and in `apps/web/.env.local` for local work:
   - `NEXT_PUBLIC_SANITY_PROJECT_ID` — the Project ID
   - `NEXT_PUBLIC_SANITY_DATASET` — `production`
   - `SANITY_REVALIDATE_SECRET` — any long random string
   Then redeploy.
4. **Load the starter content** (mission areas and draft pages) — see `apps/web/sanity-seed/README.md`.
5. **Open the Studio** at `/studio` on your site and sign in with your Sanity account. Invite editors under *Members* in sanity.io/manage.
6. **Refresh pages on publish.** In sanity.io/manage → **API → Webhooks**, add a webhook:
   - URL: `https://<your-site>/api/revalidate`
   - Trigger on: Create, Update, Delete — Filter: leave empty — Projection: `{_type}`
   - Secret: the same value as `SANITY_REVALIDATE_SECRET`
   Without the webhook, changes still appear within a minute.

### What you can edit in the Studio

| Section | Shows on |
|---|---|
| Site settings | "Next broadcast" badge on the home page |
| DKSE → Daily keys | Home page card, `/read`, each key's own page (schedule ahead — future keys stay hidden until their day, Zambia time) |
| DKSE → Wisdom quotes | The quote library the daily keys are drawn from (*Wisdom for Living a Victorious Life*) |
| DKSE → Volumes and chapters | `/read/volumes` and the chapter reader |
| Watch → episodes | Home, `/watch`, Moments of Wisdom, On Demand (paste a YouTube link) |
| Articles | `/read/articles` |
| Bookstore | Home (featured book), `/bookstore` |
| Missions → areas and stories | Home, `/missions` |
| Testimonies | `/testimonies` (only when *Approved* is ticked) |
| Pages | Statement of Faith, Where Your Gift Goes, Publish With Us, Privacy, Terms |

## Accounts (Supabase)

Readers and partners share one free account: sign up with email and password (or a one-time email link), save daily keys, and pick up reading where they left off. Partner Login uses the same account, and the account page shows the person's giving history and monthly partnership.

| Address | Purpose |
|---|---|
| `/account` | Dashboard: continue reading, saved keys, profile, partnership |
| `/account/sign-in` · `/account/sign-up` | Sign in · create an account |
| `/account/forgot-password` → `/account/reset-password` | Password reset by email |
| `/auth/confirm` | Where links in Supabase emails land |
| `/account/team` | Team inbox: contact messages (mark as handled, reply by email) and testimonies. Only for emails in `TEAM_EMAILS`, once confirmed; everyone else gets "page not found" |

Public pages stay fully cached: the "Sign in / My account" link, the *Save* button on keys and reading tracking all run in the browser. Until the Supabase variables are set, account pages show "coming soon" and the sign-in link is hidden.

**Setting up Supabase**

1. Create a project at [supabase.com](https://supabase.com) (Frankfurt, `eu-central-1`, is the closest region to Zambia).
2. Run `supabase/migrations/20261202000000_accounts.sql` in the dashboard's **SQL Editor**. It creates the `profiles`, `reading_progress`, `chapters_read` and `saved_keys` tables, with row level security so each person can only see their own data.
3. In **Authentication → URL Configuration**, set *Site URL* to your live address and add `https://<your-site>/auth/confirm` and `http://localhost:3000/auth/confirm` under *Redirect URLs*.
4. Add `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` (Project Settings → API) to Vercel and redeploy.
5. Before launch, set up custom email sending (Authentication → Emails → SMTP, e.g. with Resend). Supabase's built-in sender is limited to a few emails an hour and is meant for testing only.

## Forms, email and giving (Sprint 5)

| Address | What it does |
|---|---|
| `/contact` | Saved in Supabase (`contact_messages`) and emailed to the team |
| Home page "Stay connected" | Newsletter signup, confirmed by email (`/newsletter/confirm`, `/newsletter/unsubscribe`) |
| `/testimonies` | "Share your testimony" form: saved, and added to the Studio unapproved when `SANITY_API_WRITE_TOKEN` is set |
| `/partner/give` · `/partner` | One-time gifts and monthly partnership in ZMW through Flutterwave (mobile money Airtel/MTN/Zamtel, or card) |
| `/partner/give/thank-you` | Where Flutterwave returns givers; the payment is verified with Flutterwave before it's shown as paid |
| `/partner/give/renew/<token>` | Monthly one-tap payment link emailed to mobile money partners |
| `/api/payments/flutterwave` | Payment webhook (checks the `verif-hash` header, then re-verifies the transaction) |
| `/api/cron/partnership-reminders` | Daily at 08:00 Zambia time (`apps/web/vercel.json`): emails mobile money partners whose gift is due |

**How giving works.** The server records a pending gift, then sends the giver to Flutterwave's hosted page. When Flutterwave reports the payment (webhook or return page), the site asks Flutterwave for the real amount and status and only then marks the gift paid and emails a receipt. Amounts from the browser are never trusted. Monthly card partners are charged automatically on a Flutterwave payment plan (one plan per amount, created on first use). Mobile money can't be auto-debited, so mobile money partners get a monthly reminder email with a one-tap link. Guests can give; anyone who later creates an account with the same email sees those gifts once the email is confirmed. Signed-in partners can stop a partnership from `/account`.

**Designations:** General, Global Missions, and each mission area from the Studio. **Suggested amounts:** Studio → Site settings → *Suggested giving amounts* (defaults K50, K100, K200, K500).

**Spam protection:** hidden honeypot field, a per-visitor limit (5 an hour; a one-way hash of the IP is stored, never the IP itself), and Cloudflare Turnstile when its keys are set.

**Setup** (all optional at build time; each feature shows "coming soon" or skips email until set):

1. Run `supabase/migrations/20261203000000_forms_and_giving.sql` (already applied to the DKCN project).
2. In Vercel add `SUPABASE_SECRET_KEY` (Supabase → Project Settings → API Keys → *Secret key*) as a **Secret**. This switches on the forms.
3. **Email:** verify a sending domain in Resend, then add `RESEND_API_KEY`, `EMAIL_FROM`, `TEAM_INBOX_EMAIL` (and optionally `EMAIL_REPLY_TO`). Use the same Resend account for Supabase Auth: Supabase → Authentication → Emails → SMTP settings (host `smtp.resend.com`, port 465, user `resend`, password = the Resend API key).
4. **Giving:** open a Flutterwave business account in DKCN's name, then add `FLW_SECRET_KEY` and `FLW_WEBHOOK_HASH` as **Secret**s. In Flutterwave → Settings → Webhooks set the URL to `https://<your-site>/api/payments/flutterwave` and the secret hash to the same value as `FLW_WEBHOOK_HASH`. Test with Flutterwave's test keys first.
5. Add `CRON_SECRET` (any long random string) for the monthly reminder job.

## DKSE (Divine Keys for Spiritual Exploits)

DKSE lives under `/read`:

| Address | What it shows |
|---|---|
| `/read` | DKSE home: today's key, the library, recent keys |
| `/read/keys/2027-01-15` | One day's key, with previous/next (`/read/keys/today` jumps to the latest key) |
| `/read/volumes` · `/read/volumes/<volume>` | The library · a volume and its chapters |
| `/read/volumes/<volume>/<chapter>` | Chapter reader with previous/next chapter |

Each daily key has a title, the key itself (a short statement), a scripture reference and text, a reflection, a prayer or declaration, and an optional link to the chapter it comes from. Keys can be shared on WhatsApp or Facebook, or by copying the link. The Studio refuses two keys on the same date.

Most keys come from the **wisdom quotes library** (from *Wisdom for Living a Victorious Life*). Quotes are kept in `apps/web/src/sanity/import/wisdomQuotes.ts`; in the Studio, the **Daily keys** tool (top bar) adds any new quotes to the library, never overwriting edits made in the Studio, and **schedules keys**: it fills empty days from a start date with quotes, unused ones first (book order or shuffled), then those used longest ago. A scheduled key only points to its quote, so the title ("Wisdom Quote N"), key, reflection and scripture come from the quote, and a correction to the quote shows everywhere. Anything typed into the key itself is shown instead. Quotes marked not ready stay out of the schedule. Key pages credit the book with a link to its Bookstore page. If a day has no key, the site keeps showing the most recent one.

**Moving content from the old DKSE app:** add each volume, its chapters and the scheduled keys in the Studio before deleting the old app, then redirect `dkse-app.vercel.app` to `/read` (Vercel → old project → Settings → Domains / Redirects).

## Library subscription (reading access)

- **Free to everyone:** the daily key, the featured book in full, and the first chapter of every other volume.
- **Library subscription:** opens every ebook in the library online. Sold as 1, 3, 6 or 12 months, each paid once by mobile money or card (nothing renews automatically). Paying again before the end adds the new period after the current one. Readers get an email a week before it ends (`/api/cron/subscription-reminders`, daily).
- **Paperbacks** are bought separately (Bookstore order link or WhatsApp for now).
- **Prices:** Studio → Site settings → Library subscription prices. Subscriptions stay closed ("coming soon") until the monthly price is set *and* Flutterwave is connected. A longer plan left empty costs monthly × months.
- **How locking works:** subscribers-only chapters are published without their text; the text loads in the browser from a server action that checks the reader is signed in with a subscription running now (`lib/reading`). Locked text never appears in cached pages.
- **Data:** Supabase `orders` (one per checkout, `tx_ref` = `ord_<id>`) and `reading_access` (one row per paid period). The Flutterwave webhook sends `ord_` payments to `lib/payments/orders.ts` and everything else to giving.
- The online reader currently covers the DKSE volumes; other books join the subscription once their chapters are loaded.

## Divine Keys Media

The media house's page is `/media`: what it produces, its latest productions, and a **Work with us** enquiry for artists, worship groups and singers (the contact form with the subject pre-filled; it lands in the team inbox). Production for artists is a premium service agreed and paid off the platform. Its videos are episodes in the Studio with the programme **Music** or **Live Worship** (worship services and recorded concerts; plus an optional artist / worship group / worship centre / venue); they appear under Divine Keys Media at `/media/music` and `/media/live-worship` (old `/watch/music-videos` and `/watch/worship` addresses redirect), free to watch, credited "Produced by Divine Keys Media". In the Watch menu they’re reached through the Divine Keys Media item, and they’re left out of On Demand, which is DKCN-TV teaching, Moments of Wisdom and DKCN News only. Live streaming of services will use DKCN-TV Live once streaming is added. Films are left out for now.

## Build sequence

| Sprint | Scope | Status |
|---|---|---|
| 0 | Monorepo, Vercel, domains | ✅ Repo ready — connect Vercel |
| 1 | Design system, layout, Home page, page skeletons | ✅ Done |
| 2 | Sanity CMS: Watch, Bookstore, Missions, Articles, Testimonies, pages | ✅ Done — connect Sanity |
| 3 | DKSE rebuilt under `/read`: volumes, chapters, daily keys | ✅ Done |
| 4 | Accounts (Supabase): sign-up, reading progress, saved keys, Partner Login | ✅ Code done — Supabase project pending |
| 5 | Giving (mobile money + card), newsletter, contact and testimony forms, email | ✅ Code done — add keys (see *Forms, email and giving*) |
| 6 | PWA and offline reading, SEO, analytics, launch | |

Content shown in `[brackets]` is placeholder text, to be replaced from the CMS.
