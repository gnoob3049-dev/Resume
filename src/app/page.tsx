'use client';

import { ShieldCheck, Lock, Zap, Eye, ArrowDown, CheckCircle2, FileSearch, KeyRound, Download } from 'lucide-react';
import { PageShell } from '@/components/page-shell';
import { AnalyzeForm } from '@/components/analyze-form';
import { PricingSection } from '@/components/pricing-section';
import { UnlockDialog } from '@/components/unlock-dialog';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { useState } from 'react';

export default function Home() {
  const [unlockOpen, setUnlockOpen] = useState(false);

  return (
    <PageShell>
      {/* ----------------------------------------------------------------- */}
      {/* HERO + ANALYZER                                                    */}
      {/* ----------------------------------------------------------------- */}
      <section className="relative overflow-hidden">
        {/* soft background accents */}
        <div className="pointer-events-none absolute inset-0 -z-10">
          <div className="absolute -top-24 left-1/2 size-[520px] -translate-x-1/2 rounded-full bg-emerald-500/10 blur-3xl" />
          <div className="absolute right-[-10%] top-40 size-[360px] rounded-full bg-teal-400/10 blur-3xl" />
          <div
            className="absolute inset-0 opacity-[0.4] dark:opacity-[0.25]"
            style={{
              backgroundImage:
                'radial-gradient(circle at 1px 1px, oklch(0.5 0 0 / 0.08) 1px, transparent 0)',
              backgroundSize: '22px 22px',
            }}
          />
        </div>

        <div className="mx-auto max-w-6xl px-4 pb-10 pt-12 sm:px-6 sm:pt-16">
          <div className="mx-auto max-w-3xl text-center">
            <div className="mb-5 flex items-center justify-center gap-2">
              <Badge className="gap-1 border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-900 dark:bg-emerald-950 dark:text-emerald-300">
                <Lock className="size-3" /> 100% client-side · your resume never leaves the browser
              </Badge>
            </div>
            <h1 className="text-balance text-4xl font-extrabold leading-[1.05] tracking-tight sm:text-5xl md:text-6xl">
              See which keywords your resume is{' '}
              <span className="relative whitespace-nowrap">
                <span className="text-emerald-600">missing</span>
                <svg
                  className="absolute -bottom-1.5 left-0 w-full text-emerald-400"
                  viewBox="0 0 200 8"
                  preserveAspectRatio="none"
                >
                  <path d="M2 5 C 50 1, 150 1, 198 5" stroke="currentColor" strokeWidth="3" fill="none" strokeLinecap="round" />
                </svg>
              </span>
              .
              <br />
              <span className="text-emerald-600">$1 lifetime.</span>
            </h1>
            <p className="mx-auto mt-5 max-w-2xl text-pretty text-base text-muted-foreground sm:text-lg">
              Paste your resume and a job description. Get an honest ATS keyword
              score in ~50 milliseconds — no AI fluff, no subscription, no data
              sent to a server. Free: 1 analysis a day. Unlock everything for a
              single dollar.
            </p>

            <div className="mt-6 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-xs text-muted-foreground">
              <span className="inline-flex items-center gap-1.5">
                <Zap className="size-3.5 text-emerald-600" /> Runs in your browser
              </span>
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck className="size-3.5 text-emerald-600" /> No account needed
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="size-3.5 text-emerald-600" /> Pay once, keep forever
              </span>
            </div>
          </div>

          {/* Analyzer */}
          <div className="mx-auto mt-10 max-w-5xl">
            <AnalyzeForm onBlocked={() => setUnlockOpen(true)} />
            <div className="mt-3 flex items-center justify-center gap-1.5 text-xs text-muted-foreground">
              <ArrowDown className="size-3 animate-bounce" />
              scroll to see how it works
            </div>
          </div>
        </div>
      </section>

      {/* ----------------------------------------------------------------- */}
      {/* HOW IT WORKS                                                       */}
      {/* ----------------------------------------------------------------- */}
      <section id="how" className="scroll-mt-20 border-t bg-muted/20">
        <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
              How it works
            </h2>
            <p className="mt-3 text-muted-foreground">
              Three steps, zero magic. The whole thing runs in your browser.
            </p>
          </div>
          <div className="mt-12 grid gap-5 md:grid-cols-3">
            <StepCard
              n={1}
              icon={<FileSearch className="size-5" />}
              title="Paste your resume + the job"
              body="Drop in your resume (or upload a PDF — we read it locally) and the full job description. Both stay on your device."
            />
            <StepCard
              n={2}
              icon={<Zap className="size-5" />}
              title="We extract & match keywords"
              body="Pure TypeScript extracts the meaningful keywords and phrases from the job posting, then checks which ones your resume actually contains."
            />
            <StepCard
              n={3}
              icon={<KeyRound className="size-5" />}
              title="See your score & gaps"
              body="Get a transparent 0–100 ATS score, every missing keyword, a density heatmap, and a clean PDF export — all for $1, once."
            />
          </div>

          <Card className="mt-10 overflow-hidden border-emerald-200/60 bg-emerald-50/40 p-6 dark:border-emerald-900/50 dark:bg-emerald-950/20">
            <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-start gap-3">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-emerald-600 text-white">
                  <Download className="size-5" />
                </span>
                <div>
                  <h3 className="font-semibold">Ready to see your gaps?</h3>
                  <p className="text-sm text-muted-foreground">
                    Free analysis today, then $1 lifetime to unlock everything.
                  </p>
                </div>
              </div>
              <Button
                onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                className="gap-2 bg-emerald-600 text-white hover:bg-emerald-700"
              >
                Analyze my resume
              </Button>
            </div>
          </Card>
        </div>
      </section>

      {/* ----------------------------------------------------------------- */}
      {/* PRICING / WHY $1                                                   */}
      {/* ----------------------------------------------------------------- */}
      <PricingSection />

      {/* ----------------------------------------------------------------- */}
      {/* FAQ                                                                */}
      {/* ----------------------------------------------------------------- */}
      <section id="faq" className="scroll-mt-20 border-t bg-muted/20">
        <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6 sm:py-20">
          <div className="text-center">
            <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
              Frequently asked
            </h2>
            <p className="mt-3 text-muted-foreground">
              The honest answers you won't get from a $49/mo tool.
            </p>
          </div>
          <div className="mt-10 space-y-3">
            <Faq q="Does my resume get sent to a server?">
              No. The keyword extraction and scoring run entirely in your browser
              as TypeScript. Your resume text and the job description never touch
              our server. The only things we store server-side are unlock records
              (your email + unlock key) and an anonymous daily-usage counter.
            </Faq>
            <Faq q="Why only $1? What's the catch?">
              There's no catch and no subscription. Keyword matching is genuinely
              simple — count the words, compare the sets. We'd rather have a
              million people pay a dollar than a thousand pay forty-nine. The
              $5 and $10 tiers exist for people who want to support us.
            </Faq>
            <Faq q="Is this 'AI-powered'?">
              No, and that's the point. Recruiters widely criticize the generic
              ChatGPT-level rewriting that incumbents charge for. We give you the
              transparent, reproducible score instead — same algorithm every
              time, no hallucinated bullet points.
            </Faq>
            <Faq q="How is the ATS score calculated?">
              We extract the meaningful keywords and phrases (unigrams +
              bigrams/trigrams that appear 2+ times) from the job description,
              deduplicate so a phrase wins over its parts, then score your resume
              by the frequency-weighted percentage of those keywords it contains.
              It's a coverage metric, not a prediction.
            </Faq>
            <Faq q="What does the unlock email do?">
              After paying, we email you a one-click unlock link tied to your
              email. Click it once and a 30-day cookie unlocks every paid feature
              on that device. No password, no account.
            </Faq>
            <Faq q="Can I analyze multiple resumes / job postings?">
              Yes — unlimited. The $1 (or $5/$10) is a one-time lifetime unlock.
              Run as many analyses as you want, forever.
            </Faq>
          </div>
        </div>
      </section>

      {/* controlled unlock dialog (opened when free user hits daily limit) */}
      <UnlockDialog bare open={unlockOpen} onOpenChange={setUnlockOpen} />
    </PageShell>
  );
}

function StepCard({
  n,
  icon,
  title,
  body,
}: {
  n: number;
  icon: React.ReactNode;
  title: string;
  body: string;
}) {
  return (
    <Card className="relative p-6 transition-shadow hover:shadow-md">
      <div className="mb-4 flex items-center justify-between">
        <span className="flex size-11 items-center justify-center rounded-xl bg-emerald-600 text-white shadow-sm">
          {icon}
        </span>
        <span className="text-5xl font-black tabular-nums text-emerald-600/15">
          {n}
        </span>
      </div>
      <h3 className="text-base font-semibold">{title}</h3>
      <p className="mt-2 text-sm text-muted-foreground">{body}</p>
    </Card>
  );
}

function Faq({ q, children }: { q: string; children: React.ReactNode }) {
  return (
    <details className="group rounded-xl border bg-card p-5 [&_summary]:cursor-pointer">
      <summary className="flex items-center justify-between gap-3 font-medium marker:content-['']">
        {q}
        <span className="ml-auto text-emerald-600 transition-transform group-open:rotate-45">
          +
        </span>
      </summary>
      <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
        {children}
      </p>
    </details>
  );
}
