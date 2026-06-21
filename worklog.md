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

### Completed
- **Synonym Matching** — 40+ canonical tech terms with aliases (JavaScript↔JS, React↔React.js, Kubernetes↔K8s, PostgreSQL↔Postgres); three-tier match strength (exact/synonym/partial)
- **Keyword Export** — CSV and JSON download with free/paid gating
- **Admin Dashboard** (`/admin` + `/api/admin/stats`) — stat cards, 7-day bar chart, tier breakdown, recent unlocks table; gated behind ADMIN_TOKEN
- **Keyword Frequency Chart** — horizontal bar chart, color-coded by match status

---

## Round 4 — Job Highlighter, Score History, Live Preview (completed)

### Current Goals
1. Add job description keyword highlighter (show keywords in context)
2. Add score history tracker (store recent analyses client-side, show trend)
3. Add live score preview on homepage (real-time feedback as user types)
4. Continue styling polish

### Completed Modifications

#### 1. Job Description Highlighter (`src/components/job-highlighter.tsx`) — new feature
- **Keywords in context** — renders the job description with detected keywords highlighted directly in the text:
  - Present (exact) → emerald background
  - Present (synonym) → teal background
  - Present (partial) → amber background
  - Missing → red background
- **Overlap resolution** — scans all keyword occurrences, sorts by position, removes overlapping spans (keeps the longest)
- **Expand/collapse** — long job descriptions are truncated to ~280px height with a gradient fade; "Show full" / "Show less" toggle
- **Free vs paid gating** — free users see only the top 5 missing keywords highlighted; the rest are hidden with an unlock CTA
- **Summary line** — "16 found · 5 missing · 9 hidden highlighted above"
- **Tooltip on hover** — each highlighted keyword shows its match status

#### 2. Score History Tracker (`src/hooks/use-score-history.ts` + `src/components/score-history.tsx`) — new feature
- **Client-side storage** — stores up to 10 recent analyses in localStorage (`ats-score-history` key); data never leaves the browser
- **`useScoreHistory` hook** — subscribes to localStorage changes via storage events + a custom `ats-score-history-updated` event for same-tab updates
- **`addScoreEntry()`** — called from the result page's useEffect; records score, present count, total keywords, timestamp, and a derived label (first meaningful line of the job description)
- **ScoreHistory component** — displays:
  - **Sparkline trend chart** — SVG line chart with gradient area fill, showing score over time
  - **Trend indicator** — "Improving" / "Declining" / "Steady" (compares first-half avg vs second-half avg)
  - **History list** — each entry shows score (color-coded), label, keyword count, and time ago ("2m ago", "1h ago", "3d ago")
  - **LATEST badge** on the most recent entry
  - **Clear button** to wipe history
- **First-run experience** — shows "This is your first analysis. Run more to see your score trend over time." when only 1 entry exists

#### 3. Live Score Preview (`src/components/live-score-preview.tsx`) — new feature
- **Real-time mini score** — appears on the homepage analyze form when both textareas have enough text (30+ chars)
- **Debounced analysis** — runs the full keyword analysis client-side after 300ms of inactivity (no server round-trip)
- **Mini score ring** — small SVG circle showing the live score with color-coded fill (red/amber/emerald)
- **Status label** — "Live preview · Getting there" with "16/30 keywords found · click Analyze for the full report"
- **Animated entrance** — fade-in + slide-up animation when it appears
- **No daily-limit impact** — the live preview does NOT count against the free daily limit; only clicking "Analyze My Resume" does

### Verification Results (agent-browser, end-to-end)
- Homepage renders correctly; live score preview appears when sample data is loaded — "Live preview · Getting there" with "16/30 keywords found"
- Result page renders all new sections; no console/runtime errors
- **Job highlighter verified** — "Job description — keywords in context" with "16 found · 5 missing · 9 hidden highlighted above"; "Show full" / "Show less" toggle works
- **Score history verified** — first analysis shows "This is your first analysis. Run more to see your score trend over time." message
- Mobile viewport tested (375×812) — responsive
- Dark mode tested — correct color scheme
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
1. **Batch analysis** — upload multiple job descriptions and compare which one matches best
2. **Accessibility deep-dive** — audit heatmap/chart/highlighter color contrast, add aria-live to toast, ensure screen reader navigation for all visual components
3. **Live Stripe smoke test** — once keys exist, test real checkout + webhook end-to-end
4. **Admin auth page** — add a login form for the admin dashboard instead of relying only on bearer token
5. **Email validation improvements** — verify the unlock email domain, add rate limiting on checkout
6. **Resume editor with live re-score** — let users edit their resume on the result page and watch the score update in real-time
7. **Keyword density over time** — track how the user's score changes as they edit their resume
8. **Multi-language support** — add stop word lists and section detection for other languages
9. **Browser extension** — Chrome extension that analyzes a job posting page directly
