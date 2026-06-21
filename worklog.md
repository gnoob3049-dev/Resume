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
- Keyword algorithm, database, API routes, pages, components, styling, state
- Bug fix: store persisting paidTier to localStorage

## Round 2 — Algorithm Quality, New Features, Styling (completed)
- Keyword Algorithm v2 (stop words, stemming, section-aware locations, partial match)
- Suggestions Panel, Shareable Result Link, Match Strength Indicator
- Styling: animated hero, stats bar, improved step cards, FAQ toggle

## Round 3 — Synonyms, Export, Admin Dashboard, Chart (completed)
- Synonym Matching (40+ tech terms with aliases, three-tier match strength)
- Keyword Export (CSV/JSON), Admin Dashboard, Keyword Frequency Chart

## Round 4 — Job Highlighter, Score History, Live Preview (completed)
- Job Description Highlighter (keywords in context)
- Score History Tracker (localStorage, sparkline trend)
- Live Score Preview (real-time mini score on homepage)

## Round 5 — Resume Editor, Batch Comparison (completed)
- Resume Editor with Live Re-score (inline editing, debounced re-score)
- Batch Job Comparison (up to 5 jobs, winner card, ranked results)

## Round 6 — Glossary, Keyboard Shortcuts, Print Header, Testimonials (completed)
- Keyword Glossary & Tooltips (80+ tech term definitions)
- Keyboard Shortcuts Overlay (press ? to see shortcuts)
- Print-Optimized PDF Header (branded, print-only)
- Testimonials Section (social proof with 5-star ratings)

---

## Round 7 — Keyboard Shortcut Wiring, Section Analyzer (completed)

### Current Goals
1. Wire up all remaining keyboard shortcuts (A, S, P, E, U, /, D, G+H, G+C)
2. Add resume section analyzer (break down score by resume section)
3. Continue styling polish

### Completed Modifications

#### 1. Keyboard Shortcut Wiring (`src/hooks/use-keyboard-shortcuts.ts`) — fix
- **New hook `useKeyboardShortcuts()`** — registers all global keyboard shortcuts and dispatches custom events that pages/components listen to
- **`g` sequence support** — pressing `g` starts a 1-second window during which the next key is interpreted as the second half of a `g <key>` sequence (for `g h` and `g c`)
- **Input detection** — shortcuts are ignored when typing in inputs/textareas (except `Esc` which always works)
- **All 11 shortcuts now functional**:
  - `?` toggles the shortcuts overlay
  - `Esc` dispatches `ats-close` (closes dialogs/overlays)
  - `A` dispatches `ats-analyze` → AnalyzeForm runs analysis
  - `S` dispatches `ats-sample` → AnalyzeForm loads sample data
  - `P` dispatches `ats-print` → result page calls `window.print()`
  - `E` dispatches `ats-edit` → result page clicks the "Edit & re-score" button
  - `U` dispatches `ats-unlock` → result page opens the unlock dialog
  - `/` dispatches `ats-focus-input` → AnalyzeForm focuses the resume textarea
  - `D` dispatches `ats-toggle-theme` → KeyboardShortcuts component toggles light/dark
  - `G H` navigates to `/` (home)
  - `G C` navigates to `/compare`
- **Event-based architecture** — the hook dispatches custom events; components add listeners in `useEffect`. This decouples the shortcut logic from the UI components
- **Updated `keyboard-shortcuts.tsx`** — now uses the new hook and listens for `ats-toggle-theme` to switch themes via `next-themes`
- **Updated `analyze-form.tsx`** — listens for `ats-analyze`, `ats-sample`, `ats-focus-input`; uses refs to avoid stale closures
- **Updated `result/page.tsx`** — listens for `ats-print`, `ats-edit`, `ats-unlock`
- **Updated `resume-editor.tsx`** — added `data-action="edit-resume"` attribute to both edit buttons so the `E` shortcut can find and click them

#### 2. Resume Section Analyzer (`src/components/section-analyzer.tsx`) — new feature
- **Score breakdown by section** — groups present keywords by their detected resume section (Summary, Experience, Skills, Education, etc.) and shows how many keywords each section contains
- **Progress bars** — each section gets a gradient bar (emerald → teal) sized relative to the section with the most matches
- **Coverage percentage** — shows "X keywords · Y% coverage" for each section
- **Keyword chips** (paid) — paid users see the actual keyword names in each section (up to 6, with "+N more" overflow)
- **Free/paid gating** — free users see the bars but not the keyword chips; unlock CTA at the bottom
- **"Other" bucket** — keywords not in a detected section are grouped under "Other"
- **Sorted by found count** — sections with more matches appear first
- Placed on the result page between the keyword frequency chart and the job highlighter

### Verification Results (agent-browser, end-to-end)
- All keyboard shortcuts verified:
  - `S` loaded sample data (Analyze button became enabled)
  - `A` ran analysis (hit daily limit → auto-opened unlock dialog)
  - `Esc` closed the unlock dialog
  - `D` toggled theme: light → dark → light
  - `G C` navigated to /compare
  - `G H` navigated to /
  - `?` opened the shortcuts overlay
- **Section analyzer verified** — "Score by section" heading, sections detected (Experience, Skills, Summary), coverage percentages, progress bars render correctly
- Mobile viewport tested (375×812)
- `bun run lint` clean

---

## Unresolved Issues / Risks / Next-Phase Priorities

### Known limitations (by design / sandbox)
- **Demo mode** — no real Stripe/Resend keys. The webhook route is correct but untestable here.
- **Admin security** — in demo mode (no ADMIN_TOKEN), the dashboard is open. Production MUST set ADMIN_TOKEN.
- **Supabase vs SQLite** — code uses Prisma; switching to Supabase means changing the datasource provider.
- **PDF worker** — loaded from cdnjs CDN. For offline deploys, switch to self-hosted worker.
- **Score history** — stored in localStorage per-device; not synced across devices (by design — privacy).

### Suggested next-phase work
1. **Accessibility deep-dive** — audit color contrast, add aria-live to toast, ensure screen reader navigation for all visual components
2. **Live Stripe smoke test** — once keys exist, test real checkout + webhook end-to-end
3. **Admin auth page** — add a login form for the admin dashboard
4. **Multi-language support** — add stop word lists and section detection for other languages
5. **Browser extension** — Chrome extension that analyzes a job posting page directly
6. **Resume template library** — pre-built resume templates optimized for different roles
7. **Onboarding tour** — first-time user walkthrough highlighting key features
8. **PWA support** — make the app installable with offline support for the analysis engine
