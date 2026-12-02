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
| DKSE → Daily keys | Home page card, `/read/today`, `/read/keys` (schedule ahead — future keys stay hidden until their day, Zambia time) |
| DKSE → Volumes and chapters | `/read/volumes` and the chapter reader |
| Watch → episodes | Home, `/watch`, Moments of Wisdom, On Demand (paste a YouTube link) |
| Articles | `/read/articles` |
| Bookstore | Home (featured book), `/bookstore` |
| Missions → areas and stories | Home, `/missions` |
| Testimonies | `/testimonies` (only when *Approved* is ticked) |
| Pages | Statement of Faith, Where Your Gift Goes, Publish With Us, Privacy, Terms |

## Accounts (Supabase)

Readers and partners share one free account: sign up with email and password (or a one-time email link), save daily keys, and pick up reading where they left off. Partner Login uses the same account; giving history joins it in Sprint 5.

| Address | Purpose |
|---|---|
| `/account` | Dashboard: continue reading, saved keys, profile, partnership |
| `/account/sign-in` · `/account/sign-up` | Sign in · create an account |
| `/account/forgot-password` → `/account/reset-password` | Password reset by email |
| `/auth/confirm` | Where links in Supabase emails land |

Public pages stay fully cached: the "Sign in / My account" link, the *Save* button on keys and reading tracking all run in the browser. Until the Supabase variables are set, account pages show "coming soon" and the sign-in link is hidden.

**Setting up Supabase**

1. Create a project at [supabase.com](https://supabase.com) (Frankfurt, `eu-central-1`, is the closest region to Zambia).
2. Run `supabase/migrations/20261202000000_accounts.sql` in the dashboard's **SQL Editor**. It creates the `profiles`, `reading_progress`, `chapters_read` and `saved_keys` tables, with row level security so each person can only see their own data.
3. In **Authentication → URL Configuration**, set *Site URL* to your live address and add `https://<your-site>/auth/confirm` and `http://localhost:3000/auth/confirm` under *Redirect URLs*.
4. Add `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` (Project Settings → API) to Vercel and redeploy.
5. Before launch, set up custom email sending (Authentication → Emails → SMTP, e.g. with Resend). Supabase's built-in sender is limited to a few emails an hour and is meant for testing only.

## DKSE (Divine Keys for Spiritual Exploits)

DKSE lives under `/read`:

| Address | What it shows |
|---|---|
| `/read` | DKSE home: today's key, the library, recent keys |
| `/read/today` | Today's key (or the most recent one if none is scheduled today) |
| `/read/keys` · `/read/keys/2027-01-15` | Archive of past keys · one day's key, with previous/next |
| `/read/volumes` · `/read/volumes/<volume>` | The library · a volume and its chapters |
| `/read/volumes/<volume>/<chapter>` | Chapter reader with previous/next chapter |

Each daily key has a title, the key itself (a short statement), a scripture reference and text, a reflection, a prayer or declaration, and an optional link to the chapter it comes from. Keys can be shared on WhatsApp or Facebook, or by copying the link. The Studio refuses two keys on the same date.

**Moving content from the old DKSE app:** add each volume, its chapters and the scheduled keys in the Studio before deleting the old app, then redirect `dkse-app.vercel.app` to `/read` (Vercel → old project → Settings → Domains / Redirects).

## Build sequence

| Sprint | Scope | Status |
|---|---|---|
| 0 | Monorepo, Vercel, domains | ✅ Repo ready — connect Vercel |
| 1 | Design system, layout, Home page, page skeletons | ✅ Done |
| 2 | Sanity CMS: Watch, Bookstore, Missions, Articles, Testimonies, pages | ✅ Done — connect Sanity |
| 3 | DKSE rebuilt under `/read`: volumes, chapters, daily keys | ✅ Done |
| 4 | Accounts (Supabase): sign-up, reading progress, saved keys, Partner Login | ✅ Code done — Supabase project pending |
| 5 | Giving (mobile money + card), newsletter, prayer and contact forms | Next |
| 6 | PWA and offline reading, SEO, analytics, launch | |

Content shown in `[brackets]` is placeholder text, to be replaced from the CMS.
