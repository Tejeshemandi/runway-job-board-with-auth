# Feature documentation

## 1. Departures board (home page — `/`)

The home page lists every open job as a row in a table styled after an airport split-flap departures board.

- Each row shows: **role & company**, **location**, **work mode** (Remote/Hybrid/Onsite badge), **salary range**, and **days since posted**.
- Rows animate in with a `flap-in` CSS keyframe (a quick 3D flip), staggered by row index, so the board feels like it's "loading" the way a real split-flap sign does. This respects `prefers-reduced-motion` and disables the animation for users who've asked their OS to reduce motion.
- A live status pill (`● Board live`) and the current date sit above the board, reinforcing the "real-time departures" framing.
- Rows nearing their closing date show a small red "Closes in Nd" label; if the date has passed, the row would read "Closed" (jobs whose status flips to closed are filtered out of the main board).

**Files:** `src/app/page.tsx`, `src/components/JobRow.tsx`

## 2. Search & filters

A single control bar above the board lets a visitor narrow the list without a page reload:

- **Keyword search** — matches against role title, company name, and tags (case-insensitive, partial match).
- **Work mode filter** — Remote / Hybrid / Onsite / All.
- **Job type filter** — Full-time / Part-time / Contract / Internship / All.
- A live result counter ("N departures on the board") updates as filters change.
- All filtering happens client-side against the already-fetched job list — no extra network round-trip per keystroke.

**Files:** `src/components/SearchFilters.tsx`, filtering logic in `src/app/page.tsx` (`useMemo`)

## 3. Job detail page (`/jobs/[id]`)

Styled as a "boarding pass": a header strip with the role/company, a row of key facts (location, mode, type, salary), the full description, a bulleted requirements list, and tag chips.

- Fetches a single job by ID (`fetchJobById`), with a loading state and a "Flight not found" state for invalid/removed IDs.
- Shows how long ago the job was posted and, if a closing date is set, how many days remain (or "Closes today" / "Closes tomorrow" / "Closed").
- **Save/bookmark** button in the header — same bookmarking mechanism as the board.
- **Apply now** button opens the apply modal.

**Files:** `src/app/jobs/[id]/page.tsx`

## 4. Apply flow

A modal form (name, email, resume link, optional note) that submits directly to the `applicants` table in Supabase, linked to the job by `job_id`.

- Client-side required-field validation on name/email.
- On success, the modal switches to a "Boarding confirmed" confirmation state.
- On failure (e.g. Supabase not configured, or a network/DB error), the form shows a clear inline error instead of failing silently.

**Files:** `src/components/ApplyModal.tsx`, `submitApplication()` in `src/lib/jobs.ts`

## 5. Post a role (`/post`)

A form for employers/admins to publish a new job directly onto the board — title, company, location, work mode, job type, salary range + currency, tags, description, requirements (one per line), optional company site and closing date.

- On submit, the job is inserted into the `jobs` table with `posted_at` set to today and `status` set to `open`, then the visitor is redirected to the home page where the new listing appears immediately.
- If Supabase isn't configured, the form still renders (so the UI is reviewable) but submission returns a clear explanatory error rather than pretending to succeed.

**Files:** `src/app/post/page.tsx`, `createJob()` in `src/lib/jobs.ts`

## 6. Saved roles (`/saved`)

Lets a visitor bookmark roles they're interested in without needing an account.

- Bookmarking is implemented with `localStorage` (`runway:saved-jobs` key) via `getSavedJobIds()` / `toggleSavedJob()` in `src/lib/utils.ts` — no backend/auth required.
- The bookmark icon on both the board rows and the job detail page toggles instantly and is reflected on the `/saved` page, which cross-references saved IDs against the full job list.
- Because it's `localStorage`-based, saved jobs are per-browser, not per-account — appropriate for a lightweight, no-login demo. A future iteration could move this to a `saved_jobs` table keyed by an authenticated user.

**Files:** `src/app/saved/page.tsx`, `src/lib/utils.ts`

## 7. Resilient data layer

`src/lib/jobs.ts` centralizes all reads/writes and never lets a missing/misconfigured backend break the UI:

- `fetchJobs()` / `fetchJobById()` — read from Supabase if configured; otherwise (or on error/empty result) fall back to the local seed data in `src/lib/mockData.ts`.
- `createJob()` / `submitApplication()` — write to Supabase; if it isn't configured, return a structured `{ ok: false, error }` result that the calling form displays inline, instead of throwing or silently no-oping.

This means the app is fully demoable (browsing, filtering, viewing details) even before Supabase is wired up, and clearly explains itself the moment a write is attempted without a backend.

## 8. Design system

A dedicated visual identity ("Runway" — jobs as flight departures) implemented as CSS custom properties in `src/app/globals.css`:

- **Palette:** near-black board background, amber accent (split-flap signage color), signal green for "open"/live states, red for urgency, muted slate for secondary text.
- **Type:** IBM Plex Mono for data-dense/display text (rows, labels, headings) to evoke a terminal/signage feel; IBM Plex Sans for body copy readability.
- **Signature interaction:** the split-flap flip-in animation on job rows, tying the visual metaphor directly to the product's core action (scanning a list of openings).
