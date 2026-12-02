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
| Watch → episodes | Home, `/watch`, Moments of Wisdom, On Demand (paste a YouTube link) |
| Articles | `/read/articles` |
| Bookstore | Home (featured book), `/bookstore` |
| Missions → areas and stories | Home, `/missions` |
| Testimonies | `/testimonies` (only when *Approved* is ticked) |
| Pages | Statement of Faith, Where Your Gift Goes, Publish With Us, Privacy, Terms |

## Build sequence

| Sprint | Scope | Status |
|---|---|---|
| 0 | Monorepo, Vercel, domains | ✅ Repo ready — connect Vercel |
| 1 | Design system, layout, Home page, page skeletons | ✅ Done |
| 2 | Sanity CMS: Watch, Bookstore, Missions, Articles, Testimonies, pages | ✅ Done — connect Sanity |
| 3 | DKSE rebuilt under `/read`: volumes, chapters, daily keys | Next |
| 4 | Accounts (Supabase): sign-up, reading progress, Partner Login | |
| 5 | Giving (mobile money + card), newsletter, prayer and contact forms | |
| 6 | PWA and offline reading, SEO, analytics, launch | |

Content shown in `[brackets]` is placeholder text, to be replaced from the CMS.
