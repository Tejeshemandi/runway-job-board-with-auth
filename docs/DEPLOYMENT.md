# Deployment guide — GitHub + GitHub Actions CI/CD + Vercel

This walks through everything needed to satisfy the assessment's submission requirements: a working GitHub repo, a CI/CD pipeline that deploys to Vercel, and a live demo link.

## 1. Push the code to GitHub

```bash
cd runway-job-board
git init
git add .
git commit -m "Initial commit: Runway job board"
gh repo create runway-job-board --public --source=. --remote=origin
git push -u origin main
```

(No `gh` CLI? Create an empty repo on github.com first, then:)

```bash
git remote add origin https://github.com/<your-username>/runway-job-board.git
git branch -M main
git push -u origin main
```

## 2. Set up Supabase

1. Create a project at [supabase.com](https://supabase.com) (free tier).
2. **SQL Editor → New query** → paste and run `supabase/schema.sql`.
3. Optionally run `supabase/seed.sql` for sample listings.
4. **Project Settings → API** → copy the **Project URL** and **anon public** key.

## 3. Create the Vercel project

```bash
npm install --global vercel
vercel login
vercel link
```

`vercel link` creates a `.vercel/project.json` file locally containing `orgId` and `projectId` — you'll need both for GitHub Actions secrets.

In the Vercel dashboard, open the project → **Settings → Environment Variables** and add (for Production, Preview, and Development):

- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`

## 4. Generate a Vercel token

Go to [vercel.com/account/tokens](https://vercel.com/account/tokens) → **Create Token** → copy it (you won't see it again).

## 5. Add GitHub Actions secrets

In your GitHub repo: **Settings → Secrets and variables → Actions → New repository secret**. Add each of:

| Secret name | Value |
|---|---|
| `VERCEL_TOKEN` | the token from step 4 |
| `VERCEL_ORG_ID` | `orgId` from `.vercel/project.json` |
| `VERCEL_PROJECT_ID` | `projectId` from `.vercel/project.json` |
| `NEXT_PUBLIC_SUPABASE_URL` | your Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | your Supabase anon key |

## 6. Trigger the pipeline

```bash
git commit --allow-empty -m "Trigger CI/CD"
git push
```

Watch it run under the **Actions** tab of your repo:

- `build-and-lint` — installs deps, runs `npm run lint`, runs `npm run build`.
- `deploy` — runs only on `main` after `build-and-lint` succeeds; uses the Vercel CLI to build and deploy to production.

When it finishes, your live URL is shown in the Vercel dashboard (and in the `vercel deploy` step's log output) — typically `https://runway-job-board.vercel.app` or similar.

## 7. Verify before submitting

- [ ] Open the Vercel URL — the board loads and shows jobs
- [ ] Search and filters work
- [ ] Clicking a job opens its detail page
- [ ] Apply modal submits successfully (check the `applicants` table in Supabase)
- [ ] "Post a role" adds a new job that appears on the board (check the `jobs` table)
- [ ] Bookmarking a job shows it on `/saved`
- [ ] GitHub repo is public (or the reviewer has access) and the Actions tab shows a green run
