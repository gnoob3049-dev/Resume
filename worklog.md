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

## Current Goals / Completed Work

### Implemented & verified
- **Keyword algorithm** (`src/lib/keywords.ts`) — `extractKeywords` (tokenize →
  stop-word filter → bigram/trigram phrase detection → frequency count →
  dedupe phrases-over-tokens) + `scoreResume` (frequency-weighted coverage) +
  `scoreBand`. Runs in ~50ms client-side. The resume/job text never leaves the
  browser.
- **Database** — Prisma schema (`Unlock`, `DailyUsage`) pushed to SQLite;
  `db:push` green. Supabase migration SQL with RLS included for production.
- **API routes** (all zod-validated, JSON error envelopes):
  - `POST /api/checkout` — Stripe Checkout ($1/$5/$10); demo-mode fallback
    creates the unlock directly and returns `/success?key=…&demo=1`.
  - `POST /api/webhook/stripe` — signature verification, `checkout.session.completed`
    → insert unlock → Resend email. Correct for live; inert in demo.
  - `GET /api/unlock/[key]` — `{ valid, tier }` verification.
  - `POST /api/usage` — daily free-tier counter (1/day); paid users bypass.
- **Pages** (all use `PageShell` = sticky header + flex-1 main + sticky footer):
  - `/` — hero ("See which keywords your resume is missing. $1 lifetime."),
    dual textareas + PDF upload + sample-data, How-it-works (3 steps),
    Why-$1 competitor comparison table + 3 tier cards, FAQ.
  - `/result` — circular ATS score with color band (red/amber/emerald),
    present-keyword panel (with line location + frequency), missing-keyword
    panel (top 5 free, rest blurred behind Unlock CTA), density heatmap (paid),
    insights, print/PDF button, watermark for free PDFs.
  - `/success` — "Check your email" + demo shortcut button.
  - `/u/[key]` — verifies key, sets 30-day cookie, redirects home; invalid-key
    state handled.
- **Components** — site-header (sticky, paid badge), site-footer (sticky,
  disclaimer), analyze-form, pdf-uploader (pdf.js via Web Worker, CDN-matched
  worker), score-display, keyword-panels, density-heatmap, unlock-dialog (tier
  picker + email → checkout), pricing-section, theme-provider + theme-toggle.
- **Styling** — emerald brand accent (no blue/indigo), responsive mobile-first,
  custom scrollbars, print stylesheet (clean PDF export), dark mode via
  next-themes.
- **State** — Zustand store (in-memory result/resume/job text for privacy; only
  `anonCookie` persisted to localStorage). Unlock tier reconciled from cookie on
  every load (single source of truth).

### Verification (agent-browser, end-to-end)
- Homepage renders all sections; no console/runtime errors.
- Sample-data → Analyze → `/result` with score 59/100 ("Getting There"),
  15/30 keywords, present keywords with line locations, "5 of 15 missing shown"
  (free gating).
- Unlock dialog → demo checkout → `/success?demo=1` → click unlock link →
  `/u/[key]` verifies → `ats_unlock_key` cookie set → redirect home; header
  shows "Lifetime unlocked" badge.
- Paid re-analysis: all 15 missing keywords visible with frequency counts,
  density heatmap visible.
- Free-tier blocking: cleared cookie/storage, 1st analysis OK, 2nd analysis
  blocked with toast "You've used your free analysis today…" + auto-opened
  unlock dialog.
- Invalid unlock key → correct error page.
- `bun run lint` clean.

---

## Unresolved Issues / Risks / Next-Phase Priorities

### Known limitations (by design / sandbox)
- **Demo mode** — no real Stripe/Resend keys. The webhook route is correct but
  untestable here. On deployment, set the 8 env vars in `.env.local` (see
  `.env.local.example`) and create the 3 Stripe prices.
- **Supabase vs SQLite** — code uses Prisma; switching to Supabase means
  changing the datasource provider + running the included SQL migration. The
  `@supabase/supabase-js` client is NOT wired (would be a small swap in
  `unlock.ts` / `usage.ts` if desired).
- **PDF worker** — loaded from cdnjs CDN matched to the installed pdfjs-dist
  version. For offline/air-gapped deploys, switch to a self-hosted worker via
  `new URL('pdfjs-dist/build/pdf.worker.min.mjs', import.meta.url)`.

### Bugs found & fixed during verification
- Store was persisting `paidTier` to localStorage, which went stale when the
  unlock cookie expired/cleared — the client kept treating the user as paid.
  Fixed: `partialize` now only persists `anonCookie`; the unlock verifier
  reconciles `paidTier` from the cookie on every load (single source of truth).

### Suggested next-phase work (for the recurring cron)
1. **Keyword quality** — expand the stop-word list (e.g. `own`, `based`,
   `familiarity`, `dashboard.` trailing-period artifacts) and add light
   stemming so `engineer`/`engineering` merge. Consider ignoring tokens that are
   pure numbers or single chars.
2. **Section-aware locations** — detect resume sections (Experience, Skills,
   Education) and report "Skills · Line 20" instead of just "Line 20".
3. **Suggestions panel** — for the top 3 missing keywords, show a one-line
   "where to add it" hint (e.g. "Add to your Skills section").
4. **Shareable read-only result link** — optional, encoded fully client-side
   (no server storage) via URL hash so users can share a result without leaking
   text.
5. **Usage dashboard** — small admin route (service-role) showing unlock +
   usage counts for the operator.
6. **Accessibility pass** — audit color contrast on the heatmap tiles, add
   `aria-live` to the toast on block, ensure the score ring has a text
   alternative.
7. **Live Stripe smoke test** — once keys exist, test a real $1 checkout +
   webhook end-to-end.
