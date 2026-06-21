# ATS Match — Project Worklog

## Project Status Assessment

**ATS Match** is a resume ATS keyword optimizer web app (Next.js 16 App Router +
TypeScript + Tailwind 4 + shadcn/ui). The core value proposition — 100%
client-side keyword extraction and resume scoring with zero external API calls —
is fully implemented and verified end-to-end in the browser.

The app is **production-runnable**. In this sandbox it runs in **DEMO MODE**
(no Stripe / Resend / Supabase keys configured): checkout generates a real
unlock record in the local SQLite DB and redirects through the same
success → unlock → cookie flow, so the entire purchase UX is testable. Setting
the env vars switches it to live Stripe/Resend with no code changes.

**Tech-stack adaptation:** the spec asked for Supabase Postgres. The sandbox
ships Prisma + SQLite, so the `unlocks` and `daily_usage` tables are implemented
in Prisma (schema mirrors the requested shape 1:1) and the production-target
Supabase SQL migration + RLS policies are included in
`supabase/migrations/0001_init.sql` for direct deployment.

---

## Round 1 — Initial Build (completed)

### Implemented & verified
- **Keyword algorithm** (`src/lib/keywords.ts`) — `extractKeywords` + `scoreResume` + `scoreBand`
- **Database** — Prisma schema (`Unlock`, `DailyUsage`) + Supabase migration SQL
- **API routes** — checkout, webhook, unlock, usage (all zod-validated)
- **Pages** — `/` (hero + form + how-it-works + pricing + FAQ), `/result`, `/success`, `/u/[key]`
- **Components** — header, footer, analyze-form, score-display, keyword-panels, density-heatmap, unlock-dialog, pricing-section, theme
- **Styling** — emerald brand, responsive, print stylesheet, dark mode
- **State** — Zustand store, cookie-based unlock verification
- **Bug fix** — Store was persisting `paidTier` to localStorage; fixed so cookie is the single source of truth

---

## Round 2 — Algorithm Quality, New Features, Styling (completed)

### Completed
- **Keyword Algorithm v2** — expanded stop words (~80 new), light stemming, section-aware locations, partial match detection (50% weight), trailing-period cleanup
- **Suggestions Panel** — "Where to add them" with section recommendations (Skills/Experience/Certifications)
- **Shareable Result Link** — client-side encoded via URL hash, no server storage
- **Match Strength Indicator** — exact (green ✓) vs partial (amber ⚠)
- **Styling improvements** — animated hero, stats bar, improved step cards, FAQ toggle, score ring glow, gradient progress bars

---

## Round 3 — Synonyms, Export, Admin Dashboard, Chart (completed)

### Current Goals
1. Add keyword synonyms dictionary (React.js=React, JS=JavaScript, K8s=Kubernetes)
2. Add keyword export (CSV/JSON download)
3. Add admin usage dashboard
4. Add keyword frequency chart visualization
5. Continue styling polish

### Completed Modifications

#### 1. Synonym Matching (`src/lib/keywords.ts`) — major algorithm upgrade
- **SYNONYMS dictionary** — 40+ canonical tech terms with their aliases:
  - Languages: JavaScript↔JS/ES6/Node, TypeScript↔TS, Python↔Py, C++↔CPP, Go↔Golang
  - Frameworks: React↔React.js/ReactJS, Next.js↔NextJS, Vue.js↔Vue, Angular↔AngularJS, Svelte↔SvelteKit
  - Cloud: AWS↔Amazon Web Services, GCP↔Google Cloud, Kubernetes↔K8s, Docker↔Containers
  - Databases: PostgreSQL↔Postgres/PSQL, MongoDB↔Mongo, MySQL↔MariaDB
  - Concepts: REST↔RESTful, GraphQL↔GQL, ML↔Machine Learning, UX↔User Experience, OOP↔Object Oriented
- **`findSynonymMatch()`** — reverse-lookup function that checks all aliases of a keyword against the resume. Uses word-boundary regex for short forms (so "JS" doesn't match inside "JSON") and plain `includes` for longer forms.
- **Three-tier match strength**: exact (100% weight) → synonym (75% weight) → partial/stemmed (50% weight). The `MatchStrength` type now includes `'synonym'`.
- **`scoreResume()` updated** — checks exact → synonym → partial in sequence, with `continue` statements for clean flow control.
- **UI updates** — synonym matches show a teal Shuffle icon with "(synonym)" label; the result header shows synonym count alongside partial count.

#### 2. Keyword Export (`src/components/export-button.tsx`) — new feature
- **Dropdown menu** with CSV and JSON options (using shadcn DropdownMenu)
- **CSV export** — Type, Keyword, Frequency, Location, Match Strength columns; free users get top 5 missing + a note about hidden keywords
- **JSON export** — structured data including present/missing keywords, suggestions, score, tier, and export timestamp
- **Free vs paid gating** — free exports include a watermark note and only the visible keywords; paid exports include the full list
- **Toast feedback** — "CSV report downloaded" / "JSON report downloaded" on success
- Added to both the top and bottom action bars on the result page

#### 3. Admin Dashboard (`src/app/admin/page.tsx` + `/api/admin/stats`) — new feature
- **`GET /api/admin/stats`** — aggregates from the database:
  - Total unlocks + breakdown by tier (unlock/supporter/pro)
  - Total analyses + last 7 days breakdown
  - Unique users (cookies + emails)
  - Estimated revenue ($1/$5/$10 per tier)
  - 10 most recent unlocks with masked emails
- **Security** — gated behind `ADMIN_TOKEN` env var (bearer token). In demo mode (no token) the dashboard is open with a warning banner.
- **Dashboard UI** (`/admin`):
  - 4 stat cards: Total unlocks, Total analyses, Unique users, Est. revenue (with colored icons)
  - 7-day analyses bar chart (CSS-based, gradient bars, day labels)
  - Tier breakdown with progress bars (emerald/amber/violet per tier)
  - Recent unlocks table with masked emails (e.g., `j••••n@example.com`)
  - Demo-mode warning banner explaining how to set ADMIN_TOKEN
- **Footer link** — "Admin" added to the footer Legal column

#### 4. Keyword Frequency Chart (`src/components/keyword-chart.tsx`) — new feature
- **Horizontal bar chart** showing the top 12 keywords by frequency
- **Color-coded bars**: emerald (exact match), teal (synonym), amber (partial), red (missing)
- **Free vs paid gating** — free users see top 6; the rest are blurred behind an unlock CTA
- **Gradient bars** with frequency count labels
- **Legend** — "Found" / "Missing" color key
- Added to the result page between the keyword panels and the density heatmap

### Verification Results (agent-browser, end-to-end)
- Homepage renders correctly; no console/runtime errors
- **Synonym matching verified** — crafted a resume using "JS, TS, Vue, K8s, Postgres" against a job using "JavaScript, TypeScript, Vue.js, Kubernetes, PostgreSQL". Result: 10/16 keywords found with **4 synonyms** detected and labeled correctly in the UI.
- **Export verified** — CSV export triggered download with "CSV saved!" button feedback; dropdown shows CSV (Spreadsheet) and JSON (Structured data) options
- **Admin dashboard verified** — shows real data: 4 unlocks, 12 analyses, 8 unique users, $4 estimated revenue; tier breakdown bars render; 7-day chart renders; recent unlocks table with masked emails
- **Keyword chart** renders with color-coded bars and legend
- Mobile viewport tested (375×812) — responsive
- `bun run lint` clean

---

## Unresolved Issues / Risks / Next-Phase Priorities

### Known limitations (by design / sandbox)
- **Demo mode** — no real Stripe/Resend keys. The webhook route is correct but untestable here.
- **Admin security** — in demo mode (no ADMIN_TOKEN), the dashboard is open. Production MUST set ADMIN_TOKEN.
- **Supabase vs SQLite** — code uses Prisma; switching to Supabase means changing the datasource provider.
- **PDF worker** — loaded from cdnjs CDN. For offline deploys, switch to self-hosted worker.

### Suggested next-phase work
1. **Job description keyword highlighter** — show the job description with keywords highlighted in context (present=green, missing=red)
2. **Resume scoring trends** — if user analyzes multiple times, show a trend line of score changes (stored client-side)
3. **Batch analysis** — upload multiple job descriptions and compare which one matches best
4. **Accessibility deep-dive** — audit heatmap/chart color contrast, add aria-live to toast, ensure screen reader navigation for the score ring
5. **Live Stripe smoke test** — once keys exist, test real checkout + webhook end-to-end
6. **Admin auth page** — add a login form for the admin dashboard instead of relying only on bearer token
7. **Email validation improvements** — verify the unlock email domain, add rate limiting on checkout
8. **Keyword density over time** — track how the user's score changes as they edit their resume (live re-score)
