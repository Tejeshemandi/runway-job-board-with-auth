# Runway — a job board that reads like a departures board

Runway lists every open role the way an airport lists flights: role, company, location, and when the gate (application window) closes. Built as a technical assessment project.

**Live demo:** (https://runway-job-board-with-auth-tejeshemandis-projects.vercel.app
)
**Repository:** https://github.com/Tejeshemandi/runway-job-board-with-auth

![Node](https://img.shields.io/badge/Node-20-informational)
![Next.js](https://img.shields.io/badge/Next.js-16-black)
![Tailwind](https://img.shields.io/badge/Tailwind-4-38bdf8)
![Supabase](https://img.shields.io/badge/Supabase-Postgres-3ecf8e)

---

## Tech stack

| Layer          | Choice                                   | Why |
|----------------|-------------------------------------------|-----|
| Framework      | Next.js 16 (App Router, TypeScript)       | First-class Vercel deploys, file-based routing, React Server/Client Components |
| Styling        | Tailwind CSS 4                            | Fast, consistent, themeable via CSS variables |
| Data           | Supabase (managed Postgres)               | Real relational DB with instant REST access, generous free tier |
| Icons          | lucide-react                              | Lightweight, tree-shakeable icon set |
| Hosting        | Vercel                                    | Zero-config Next.js hosting, preview deployments per PR |
| CI/CD          | GitHub Actions                            | Lints and builds on every push/PR, deploys to Vercel on merge to `main` |

This stack was chosen to line up with a JavaScript/Node.js/SQL background — everything here is either JavaScript/TypeScript or plain SQL (Supabase's Postgres), with no new language to learn.

## Features

- **Departures-board home page** — every open role listed as a row (role, company, location, work mode, salary, posted date), with a signature split-flap flip-in animation on load.
- **Live search & filters** — filter by keyword, work mode (Remote/Hybrid/Onsite), and job type (Full-time/Part-time/Contract/Internship), all client-side and instant.
- **Job detail page** — a "boarding pass" styled page with full description, requirements, tags, posting date, and a closing-date countdown that turns red inside 3 days.
- **Apply flow** — a modal application form (name, email, resume link, note) that writes to the `applicants` table in Supabase.
- **Post a role** — a form for employers to publish a new opening directly to the board (writes to the `jobs` table).
- **Save/bookmark roles** — bookmark any role with one click; saved roles persist in the browser (`localStorage`) and show up on a dedicated **Saved** page.
- **Graceful fallback** — if Supabase isn't configured (e.g. a preview deploy without env vars), the app automatically falls back to local seed data so the UI is never broken or empty.
- **Responsive, accessible UI** — usable down to mobile widths, visible keyboard focus states, and `prefers-reduced-motion` respected for the flip animation.

## Getting started locally

```bash
git clone <your-repo-url>
cd runway-job-board
npm install
cp .env.example .env.local   # then fill in your Supabase credentials
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

> Don't have Supabase set up yet? The app still runs — it falls back to local seed data in `src/lib/mockData.ts`, so you can preview the whole UI immediately.

## Setting up Supabase (for real data)

1. Create a free project at [supabase.com](https://supabase.com).
2. Open **SQL Editor** → run `supabase/schema.sql` (creates `jobs` and `applicants` tables with Row Level Security policies).
3. Optionally run `supabase/seed.sql` to load a few sample listings.
4. Go to **Project Settings → API**, copy the **Project URL** and **anon public key**.
5. Put them in `.env.local`:
   ```
   NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-public-key
   ```

## Project structure

```
src/
  app/
    page.tsx              # home page — the departures board
    jobs/[id]/page.tsx     # job detail ("boarding pass")
    post/page.tsx          # post-a-role form
    saved/page.tsx          # saved/bookmarked roles
    layout.tsx, globals.css # shared layout + design tokens
  components/
    Header.tsx, JobRow.tsx, SearchFilters.tsx, ApplyModal.tsx
  lib/
    supabase.ts   # Supabase client (with safe fallback)
    jobs.ts       # data access layer (fetch/create jobs, submit applications)
    types.ts      # shared TypeScript types
    mockData.ts   # local seed data used as a fallback
    utils.ts      # salary formatting, date helpers, saved-jobs (localStorage)
supabase/
  schema.sql   # table definitions + RLS policies
  seed.sql     # optional sample data
.github/workflows/ci-cd.yml  # CI/CD pipeline
```

See [`docs/FEATURES.md`](./docs/FEATURES.md) for a full feature-by-feature writeup.

## Deployment (CI/CD → Vercel)

This repo ships with a GitHub Actions pipeline (`.github/workflows/ci.yml`) that:

1. **On every push/PR** — installs dependencies, runs ESLint, and runs a production build (`build-and-lint` job). This is the CI gate.
2. **On push to `main`, after CI passes** — deploys to Vercel using the Vercel CLI (`deploy` job). This is the CD step.

To enable it:

1. Push this repo to GitHub.
2. Create a Vercel project (`vercel link` locally, or import the repo in the Vercel dashboard) and note the values it generates in `.vercel/project.json`: `orgId` and `projectId`.
3. Create a [Vercel access token](https://vercel.com/account/tokens).
4. In your GitHub repo, go to **Settings → Secrets and variables → Actions** and add:
   - `VERCEL_TOKEN`
   - `VERCEL_ORG_ID`
   - `VERCEL_PROJECT_ID`
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
5. Also add the two `NEXT_PUBLIC_SUPABASE_*` variables directly in the Vercel project's **Settings → Environment Variables** (Vercel needs them at build/runtime too, not just GitHub Actions).
6. Push to `main` — the Actions tab will show the pipeline run, then the site goes live on your Vercel URL.

Full step-by-step commands are in [`docs/DEPLOYMENT.md`](./docs/DEPLOYMENT.md).

## License

MIT — built as a technical assessment project.
