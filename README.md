# Divine Keys Christian Network (DKCN)

The DKCN platform: website, Divine Keys for Spiritual Exploits (DKSE), and later the mobile app — in one repository.

*Demonstrating Kingdom Reality.*

## Structure

```
apps/
  web/            DKCN website (Next.js App Router) — includes DKSE under /read
packages/
  ui/             Shared design tokens (colours, fonts) and components
  content/        Site data and content queries (placeholders until the CMS is connected)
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
3. Add the environment variable `NEXT_PUBLIC_SITE_URL` (for example `https://dkcn.org`).
4. Deploy. After that, every push to `main` goes live and every pull request gets a preview link.

## Build sequence

| Sprint | Scope | Status |
|---|---|---|
| 0 | Monorepo, Vercel, domains | ✅ Repo ready — connect Vercel |
| 1 | Design system, layout, Home page, page skeletons | ✅ Done |
| 2 | Sanity CMS: About, Missions, Bookstore, Moments of Wisdom | Next |
| 3 | DKSE rebuilt under `/read`: volumes, chapters, daily keys | |
| 4 | Accounts (Supabase): sign-up, reading progress, Partner Login | |
| 5 | Giving (mobile money + card), newsletter, prayer and contact forms | |
| 6 | PWA and offline reading, SEO, analytics, launch | |

Content shown in `[brackets]` is placeholder text, to be replaced from the CMS.
