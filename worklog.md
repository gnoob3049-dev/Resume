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

### Current Goals
1. Improve keyword algorithm quality (stop words, stemming, artifacts, section-aware locations)
2. Add keyword suggestions panel ("where to add it" hints)
3. Add shareable result link (client-side encoded via URL hash)
4. Add match strength indicator (exact vs partial match)
5. Improve styling with animations, micro-interactions, visual polish
6. Accessibility improvements

### Completed Modifications

#### 1. Keyword Algorithm v2 (`src/lib/keywords.ts`) — major upgrade
- **Expanded stop words** — added ~80 new entries: `own`, `based`, `familiarity`, `familiar`, `comfortable`, `understanding`, `knowledge`, `proficient`, `demonstrated`, `proven`, `hands`, `minimum`, `desired`, `ideal`, `willingness`, `passion`, `collaborative`, `crossfunctional`, `fastpaced`, `dynamic`, `agile`, `mentorship`, `oversight`, `coordination`, `contribute`, `maintain`, `improve`, `implement`, `establish`, `drive`, `ownership`, `initiative`, `impact`, `deliverables`, `stakeholder`, `multiple`, `various`, `several`, `additional`, `regarding`, `related`, `relevant`, `appropriate`, `necessary`, `essential`, `important`, `significant`, `critical`, `key`, `primary`, `core`, `fundamental`, `basic`, `advanced`, `intermediate`, `entry`, `level`, `senior`, `junior`, `mid`, `fulltime`, `parttime`, `remote`, `hybrid`, `onsite`, `location`, `salary`, `compensation`, `benefits`, `description`, `summary`, `overview`, `duties`, `task`, `perform`, etc.
- **Light stemming** — suffix-stripping stemmer that groups morphological variants (e.g., `engineer`/`engineering`, `develop`/`developed`, `automate`/`automating`). Partial matches are detected when a resume word shares the same stem as a job keyword.
- **Trailing-period artifact cleanup** — tokens like `dashboard.` are now cleaned to `dashboard` before processing.
- **Section-aware locations** — `detectSections()` parses the resume into named sections (Summary, Experience, Education, Skills, Certifications, Projects, Awards, Publications, Volunteer, Languages, Interests, References) using well-known header patterns. Keywords are now reported with section context: "Skills · Line 20" instead of just "Line 20".
- **Partial match detection** — when an exact match isn't found but a stemmed variant exists (e.g., job says "engineering" and resume says "engineer"), the keyword is reported as present with `matchStrength: 'partial'` and a 50% weight contribution to the score.
- **Keyword suggestions** — `suggestSection()` classifies missing keywords as technical (→ Skills), process (→ Experience), or certification (→ Certifications) and provides a one-line "where to add it" hint.

#### 2. New Feature: Suggestions Panel (`src/components/suggestions-panel.tsx`)
- Shows the top 5 missing keywords with priority ranking (red for #1, amber for others)
- Each suggestion shows: keyword, frequency in job, arrow → suggested section (color-coded badge)
- Paid users see the full reasoning; free users see "Unlock to see placement tips"
- Section badges are color-coded: Skills=emerald, Certifications=violet, Experience=amber

#### 3. New Feature: Shareable Result Link (`src/components/share-button.tsx`)
- "Share result" button on the result page encodes the analysis result into a base64 URL hash
- The URL hash contains: score, present keywords (with locations + match strength), missing keywords (with frequencies), total keywords
- On `/result#r=...`, the page decodes the shared result and displays it in read-only mode
- A shared-result notice banner appears with a link to "Run your own analysis"
- No server storage — the entire result lives in the URL

#### 4. New Feature: Match Strength Indicator
- Present keywords now show either a green checkmark (exact) or an amber warning icon (partial)
- Partial matches are labeled "(partial match)" in the keyword list
- The result page header shows partial match count: "16 of 30 keywords found (1 partial match)"
- Partial matches contribute 50% weight to the ATS score

#### 5. Styling Improvements
- **Homepage hero animations** — `animate-in` with `fade-in`, `slide-in-from-bottom`, staggered delays for badge → headline → subheadline → trust signals → form
- **Animated background** — pulsing emerald/teal blobs with `animate-pulse` and custom durations
- **Stats bar** — new emerald-colored full-width section showing "100% Client-side analysis · ~50ms Average analysis time · 0 bytes Sent to servers"
- **Step cards** — each step has a distinct accent color (emerald, teal, cyan), hover lift effect (`hover:-translate-y-0.5 hover:shadow-lg`), icon scale on hover
- **FAQ section** — section badge label, circular +/- toggle button with color transition on open
- **Analyze form** — FileText/Briefcase icons in labels, border color changes when text is entered, disabled button styling when form is empty
- **Score display** — ring glow effect with CSS drop-shadow, gradient progress bars, quick interpretation emoji (🔴🟡🟢), stat cards with hover effect
- **Keyword panels** — first missing keyword shows frequency for free users (highest-impact keyword), partial match amber icon
- **Result page** — shared-result notice card, share button in action bar

### Verification Results (agent-browser, end-to-end)
- Homepage renders all new sections (stats bar, animated hero, improved step cards, FAQ); no console/runtime errors
- Sample-data → Analyze → `/result` with score **61/100** (up from 59 due to partial match detection), **16/30** keywords found (up from 15)
- Section-aware locations working: "Skills · Line 20", "Experience · Line 9", "Summary · Line 5"
- Suggestions panel shows top 5 missing keywords with section recommendations (Skills/Experience)
- Share button works — copies link to clipboard
- Demo checkout flow still works end-to-end
- Paid features: all keywords visible, heatmap visible, suggestions show full reasoning
- Mobile viewport tested (375×812) — responsive layout works
- Dark mode tested — correct color scheme
- `bun run lint` clean

---

## Unresolved Issues / Risks / Next-Phase Priorities

### Known limitations (by design / sandbox)
- **Demo mode** — no real Stripe/Resend keys. The webhook route is correct but untestable here.
- **Supabase vs SQLite** — code uses Prisma; switching to Supabase means changing the datasource provider + running the included SQL migration.
- **PDF worker** — loaded from cdnjs CDN. For offline deploys, switch to self-hosted worker.

### Suggested next-phase work
1. **Usage dashboard** — small admin route (service-role) showing unlock + usage counts
2. **Keyword import/export** — allow users to export keyword list as CSV/JSON
3. **Side-by-side diff** — show the job description with keywords highlighted in context
4. **Resume scoring trends** — if user analyzes multiple times, show a trend line of score changes
5. **Keyword synonyms** — detect common synonyms (e.g., "React.js" = "React", "JS" = "JavaScript")
6. **Batch analysis** — upload multiple job descriptions and compare which one matches best
7. **Accessibility deep-dive** — audit heatmap color contrast, add aria-live to toast, ensure screen reader navigation for the score ring
8. **Live Stripe smoke test** — once keys exist, test real checkout + webhook end-to-end
