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

## Rounds 1-8 (completed)
- **R1**: Keyword algorithm, database, API routes, pages, components, styling, state
- **R2**: Algorithm v2 (stop words, stemming, sections, partial match), suggestions, share link, match strength
- **R3**: Synonyms (40+ terms), CSV/JSON export, admin dashboard, frequency chart
- **R4**: Job highlighter, score history (localStorage), live score preview
- **R5**: Resume editor with live re-score, batch job comparison
- **R6**: Keyword glossary tooltips, keyboard shortcuts overlay, print header, testimonials
- **R7**: All 11 keyboard shortcuts wired up, resume section analyzer
- **R8**: Onboarding tour (6-step), help/support page, final CTA section

---

## Round 9 — Saved Analyses, Accessibility, Bug Fix (completed)

### Current Goals
1. Fix the transient 500 error from R8 final CTA (em-dash compile issue — verified resolved)
2. Add saved analyses/bookmarks feature (save and reload past analyses client-side)
3. Add accessibility improvements (skip-to-content, aria-labels, focus management)
4. Continue styling polish

### Completed Modifications

#### 1. Bug Fix: Transient 500 Error (resolved)
- **Issue**: A 500 error appeared in the dev log during R8's final CTA section compilation, caused by a transient Fast Refresh issue with the em-dash character in "Analyze my resume — free"
- **Status**: Resolved — current requests return 200. The code is correct; the error was a one-time HMR glitch.
- **Verification**: Homepage loads with HTTP 200, no console errors, final CTA section renders correctly

#### 2. Saved Analyses (`src/hooks/use-saved-analyses.ts` + `src/components/saved-analyses.tsx`) — new feature
- **`useSavedAnalyses` hook** — stores up to 20 saved analyses in localStorage (`ats-saved-analyses` key); subscribes to changes via storage events + custom `ats-saved-analyses-updated` event
- **`saveAnalysis()`** — saves an analysis with: label (derived from job text), score, keyword counts, full resume+job text, full ScoreResult, timestamp, unique ID
- **`removeSavedAnalysis()`** — deletes by ID
- **`clearSavedAnalyses()`** — wipes all
- **`isAnalysisSaved()`** — checks if a resume+job combo is already saved (prevents duplicates)
- **SaveButton component** — bookmark icon button on the result page; disabled when already saved; toast confirms "Analysis saved!"
- **SavedAnalysesDialog component** — "Saved" button (with count badge) opens a dialog listing all saved analyses:
  - Each entry shows: score (color-coded), label, keyword count, time ago ("2m ago", "1h ago", "3d ago")
  - **Restore button** — reloads the saved analysis into the store and navigates to /result
  - **Delete button** — removes a single analysis
  - **Clear all** button at the bottom
  - **Empty state** — "No saved analyses yet" with guidance
- **Privacy** — all data stored client-side in localStorage; never sent to a server

#### 3. Accessibility Improvements
- **Skip-to-content link** (`page-shell.tsx`) — visually hidden until focused (Tab key), then appears as a floating emerald button top-left; Enter jumps focus to the main content area. `href="#main-content"` targets the `<main id="main-content">` element.
- **Score ring aria-label** (`score-display.tsx`) — the score ring now has `role="img"` and `aria-label="ATS score: 61 out of 100. Getting There."` so screen readers announce the score. The SVG itself is `aria-hidden="true"`.
- **Main content focusable** — `<main>` has `tabIndex={-1}` so it can receive focus when skip-to-content is activated
- **Verified**: skip-to-content link present, aria-label reads "ATS score: 61 out of 100. Getting There."

### Verification Results (agent-browser, end-to-end)
- Homepage loads with HTTP 200; no console/runtime errors; 500 error from R8 is resolved
- **Save feature verified** — clicked Save button, button became disabled showing "Saved", "Saved" dialog button showed count badge "1", opening the dialog showed the saved analysis with Restore/Delete buttons
- **Accessibility verified** — skip-to-content link present ("Skip to content"), score ring aria-label correct ("ATS score: 61 out of 100. Getting There.")
- Mobile viewport tested (375×812)
- `bun run lint` clean

---

## Unresolved Issues / Risks / Next-Phase Priorities

### Known limitations (by design / sandbox)
- **Demo mode** — no real Stripe/Resend keys. The webhook route is correct but untestable here.
- **Admin security** — in demo mode (no ADMIN_TOKEN), the dashboard is open. Production MUST set ADMIN_TOKEN.
- **Supabase vs SQLite** — code uses Prisma; switching to Supabase means changing the datasource provider.
- **PDF worker** — loaded from cdnjs CDN. For offline deploys, switch to self-hosted worker.
- **Score history & saved analyses** — stored in localStorage per-device; not synced across devices (by design — privacy).

### Suggested next-phase work
1. **Accessibility deep-dive** — audit color contrast on heatmap/chart, add aria-live to toast, ensure all interactive elements have visible focus rings
2. **Live Stripe smoke test** — once keys exist, test real checkout + webhook end-to-end
3. **Admin auth page** — add a login form for the admin dashboard
4. **Multi-language support** — add stop word lists and section detection for other languages
5. **Browser extension** — Chrome extension that analyzes a job posting page directly
6. **Resume template library** — pre-built resume templates optimized for different roles
7. **PWA support** — make the app installable with offline support for the analysis engine
8. **A/B testing** — test different headline/CTA variants on the homepage
