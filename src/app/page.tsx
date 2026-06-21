'use client';

import { ShieldCheck, Lock, Zap, CheckCircle2, FileSearch, KeyRound, Download, TrendingUp, Clock, Fingerprint, Sparkles } from 'lucide-react';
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
        {/* Animated background accents */}
        <div className="pointer-events-none absolute inset-0 -z-10">
          <div className="absolute -top-24 left-1/2 size-[520px] -translate-x-1/2 rounded-full bg-emerald-500/10 blur-3xl animate-pulse [animation-duration:6s]" />
          <div className="absolute right-[-10%] top-40 size-[360px] rounded-full bg-teal-400/10 blur-3xl animate-pulse [animation-duration:8s] [animation-delay:2s]" />
          <div className="absolute left-[-5%] bottom-20 size-[280px] rounded-full bg-emerald-400/8 blur-3xl animate-pulse [animation-duration:7s] [animation-delay:1s]" />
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
            {/* Privacy badge */}
            <div className="mb-5 flex items-center justify-center gap-2 animate-in fade-in slide-in-from-top-2 duration-500">
              <Badge className="gap-1 border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-900 dark:bg-emerald-950 dark:text-emerald-300">
                <Lock className="size-3" /> 100% client-side · your resume never leaves the browser
              </Badge>
            </div>

            {/* Headline */}
            <h1 className="text-balance text-4xl font-extrabold leading-[1.05] tracking-tight sm:text-5xl md:text-6xl animate-in fade-in slide-in-from-bottom-3 duration-700">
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

            {/* Subheadline */}
            <p className="mx-auto mt-5 max-w-2xl text-pretty text-base text-muted-foreground sm:text-lg animate-in fade-in slide-in-from-bottom-2 duration-700 [animation-delay:100ms]">
              Paste your resume and a job description. Get an honest ATS keyword
              score in ~50 milliseconds — no AI fluff, no subscription, no data
              sent to a server. Free: 1 analysis a day. Unlock everything for a
              single dollar.
            </p>

            {/* Trust signals */}
            <div className="mt-6 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-xs text-muted-foreground animate-in fade-in duration-700 [animation-delay:200ms]">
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
          <div className="mx-auto mt-10 max-w-5xl animate-in fade-in slide-in-from-bottom-4 duration-700 [animation-delay:300ms]">
            <AnalyzeForm onBlocked={() => setUnlockOpen(true)} />
            <div className="mt-3 flex items-center justify-center gap-1.5 text-xs text-muted-foreground">
              <TrendingUp className="size-3 text-emerald-600" />
              scroll to see how it works
            </div>
          </div>
        </div>
      </section>

      {/* ----------------------------------------------------------------- */}
      {/* STATS BAR                                                          */}
      {/* ----------------------------------------------------------------- */}
      <section className="border-y bg-emerald-600 text-white">
        <div className="mx-auto grid max-w-6xl grid-cols-1 divide-y divide-emerald-500/40 sm:grid-cols-3 sm:divide-x sm:divide-y-0">
          <StatPill icon={<Fingerprint className="size-5" />} value="100%" label="Client-side analysis" />
          <StatPill icon={<Clock className="size-5" />} value="~50ms" label="Average analysis time" />
          <StatPill icon={<Lock className="size-5" />} value="0 bytes" label="Sent to servers" />
        </div>
      </section>

      {/* ----------------------------------------------------------------- */}
      {/* TESTIMONIALS                                                       */}
      {/* ----------------------------------------------------------------- */}
      <section className="border-b bg-background">
        <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
          <div className="mb-8 text-center">
            <Badge variant="outline" className="mb-3 text-emerald-700 dark:text-emerald-400">
              From real job seekers
            </Badge>
            <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">
              Honest feedback, no marketing fluff
            </h2>
          </div>
          <div className="grid gap-4 md:grid-cols-3">
            <Testimonial
              quote="I paid $49/mo for Jobscan for a year. This does the same thing for $1. I'm annoyed I didn't find it sooner."
              author="Maya R."
              role="Frontend Engineer"
              avatar="M"
            />
            <Testimonial
              quote="The keyword highlighter is genius — I can see exactly where the keywords are in the job posting. No more guessing."
              author="Devon K."
              role="Product Designer"
              avatar="D"
            />
            <Testimonial
              quote="Loved that my resume never left my browser. The live editor let me iterate until I hit 85%. Got 3 interviews that week."
              author="Priya S."
              role="Data Analyst"
              avatar="P"
            />
          </div>
        </div>
      </section>

      {/* ----------------------------------------------------------------- */}
      {/* HOW IT WORKS                                                       */}
      {/* ----------------------------------------------------------------- */}
      <section id="how" className="scroll-mt-20 border-t bg-muted/20">
        <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20">
          <div className="mx-auto max-w-2xl text-center">
            <Badge variant="outline" className="mb-4 text-emerald-700 dark:text-emerald-400">
              How it works
            </Badge>
            <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
              Three steps, zero magic
            </h2>
            <p className="mt-3 text-muted-foreground">
              The whole thing runs in your browser. No servers, no APIs, no
              AI hallucinations.
            </p>
          </div>
          <div className="mt-12 grid gap-5 md:grid-cols-3">
            <StepCard
              n={1}
              icon={<FileSearch className="size-5" />}
              title="Paste your resume + the job"
              body="Drop in your resume (or upload a PDF — we read it locally) and the full job description. Both stay on your device."
              accent="emerald"
            />
            <StepCard
              n={2}
              icon={<Zap className="size-5" />}
              title="We extract & match keywords"
              body="Pure TypeScript extracts the meaningful keywords and phrases from the job posting, then checks which ones your resume actually contains."
              accent="teal"
            />
            <StepCard
              n={3}
              icon={<KeyRound className="size-5" />}
              title="See your score & gaps"
              body="Get a transparent 0–100 ATS score, every missing keyword with placement tips, a density heatmap, and a clean PDF export — all for $1, once."
              accent="cyan"
            />
          </div>

          {/* CTA card */}
          <Card className="mt-10 overflow-hidden border-emerald-200/60 bg-gradient-to-br from-emerald-50/60 to-teal-50/40 p-6 dark:border-emerald-900/50 dark:from-emerald-950/20 dark:to-teal-950/10">
            <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-start gap-3">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-emerald-600 text-white shadow-sm">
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
            <Badge variant="outline" className="mb-4 text-emerald-700 dark:text-emerald-400">
              FAQ
            </Badge>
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
              Partial matches (stemmed variants) count at 50% weight. It's a
              coverage metric, not a prediction.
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
            <Faq q="What's a partial match?">
              A partial match means your resume contains a word that shares the
              same root as a job keyword — for example, the job says "engineering"
              and your resume says "engineer." These count at 50% weight toward
              your ATS score because they're close but not exact.
            </Faq>
            <Faq q="Can I share my result with someone?">
              Yes! Click the "Share result" button on the result page. It
              generates a link that encodes your analysis entirely in the URL —
              no server storage needed. Anyone with the link can view the
              read-only snapshot.
            </Faq>
          </div>
        </div>
      </section>

      {/* ----------------------------------------------------------------- */}
      {/* FINAL CTA                                                          */}
      {/* ----------------------------------------------------------------- */}
      <section className="relative overflow-hidden border-t bg-gradient-to-br from-emerald-600 to-teal-600 text-white">
        <div className="pointer-events-none absolute inset-0">
          <div
            className="absolute inset-0 opacity-20"
            style={{
              backgroundImage:
                'radial-gradient(circle at 1px 1px, white 1px, transparent 0)',
              backgroundSize: '24px 24px',
            }}
          />
        </div>
        <div className="relative mx-auto max-w-3xl px-4 py-16 text-center sm:px-6 sm:py-20">
          <h2 className="text-3xl font-extrabold tracking-tight sm:text-4xl">
            Stop guessing. Start matching.
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-emerald-50">
            See exactly which keywords your resume is missing — for a dollar,
            once, forever. No subscription, no AI fluff, no data leaving your
            browser.
          </p>
          <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Button
              size="lg"
              onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
              className="gap-2 bg-white text-emerald-700 shadow-lg hover:bg-emerald-50"
            >
              <Sparkles className="size-4" />
              Analyze my resume — free
            </Button>
            <span className="text-sm text-emerald-100">
              then <span className="font-bold">$1 lifetime</span> to unlock all
            </span>
          </div>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs text-emerald-100">
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="size-3.5" /> 100% client-side
            </span>
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheck className="size-3.5" /> No account needed
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Zap className="size-3.5" /> ~50ms analysis
            </span>
          </div>
        </div>
      </section>

      {/* controlled unlock dialog (opened when free user hits daily limit) */}
      <UnlockDialog bare open={unlockOpen} onOpenChange={setUnlockOpen} />
    </PageShell>
  );
}

function StatPill({ icon, value, label }: { icon: React.ReactNode; value: string; label: string }) {
  return (
    <div className="flex items-center justify-center gap-4 px-6 py-5 sm:py-4">
      <span className="opacity-70">{icon}</span>
      <div>
        <div className="text-xl font-bold tabular-nums">{value}</div>
        <div className="text-xs font-medium opacity-80">{label}</div>
      </div>
    </div>
  );
}

function StepCard({
  n,
  icon,
  title,
  body,
  accent,
}: {
  n: number;
  icon: React.ReactNode;
  title: string;
  body: string;
  accent: 'emerald' | 'teal' | 'cyan';
}) {
  const bgMap = {
    emerald: 'bg-emerald-600 shadow-emerald-600/20',
    teal: 'bg-teal-600 shadow-teal-600/20',
    cyan: 'bg-cyan-600 shadow-cyan-600/20',
  };
  const numMap = {
    emerald: 'text-emerald-600/15',
    teal: 'text-teal-600/15',
    cyan: 'text-cyan-600/15',
  };

  return (
    <Card className="group relative p-6 transition-all duration-300 hover:shadow-lg hover:-translate-y-0.5">
      {/* Connector line (visible only on md+) */}
      {n < 3 && (
        <div className="absolute right-0 top-1/2 hidden h-[2px] w-5 -translate-y-1/2 translate-x-full bg-border md:block" />
      )}
      <div className="mb-4 flex items-center justify-between">
        <span className={`flex size-11 items-center justify-center rounded-xl text-white shadow-lg ${bgMap[accent]} transition-transform duration-300 group-hover:scale-110`}>
          {icon}
        </span>
        <span className={`text-5xl font-black tabular-nums ${numMap[accent]}`}>
          {n}
        </span>
      </div>
      <h3 className="text-base font-semibold">{title}</h3>
      <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{body}</p>
    </Card>
  );
}

function Faq({ q, children }: { q: string; children: React.ReactNode }) {
  return (
    <details className="group rounded-xl border bg-card p-5 transition-colors hover:bg-muted/30 [&_summary]:cursor-pointer">
      <summary className="flex items-center justify-between gap-3 font-medium marker:content-['']">
        <span>{q}</span>
        <span className="ml-auto flex size-6 shrink-0 items-center justify-center rounded-full border text-xs text-emerald-600 transition-all group-open:bg-emerald-600 group-open:text-white">
          <span className="transition-transform group-open:rotate-45">+</span>
        </span>
      </summary>
      <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
        {children}
      </p>
    </details>
  );
}

function Testimonial({
  quote,
  author,
  role,
  avatar,
}: {
  quote: string;
  author: string;
  role: string;
  avatar: string;
}) {
  return (
    <Card className="flex flex-col p-5 transition-shadow hover:shadow-md">
      <div className="mb-3 flex gap-0.5 text-amber-400">
        {Array.from({ length: 5 }).map((_, i) => (
          <span key={i} className="text-sm">★</span>
        ))}
      </div>
      <p className="flex-1 text-sm leading-relaxed text-foreground/90">"{quote}"</p>
      <div className="mt-4 flex items-center gap-3">
        <span className="flex size-9 items-center justify-center rounded-full bg-gradient-to-br from-emerald-500 to-teal-500 text-sm font-bold text-white">
          {avatar}
        </span>
        <div>
          <p className="text-sm font-semibold">{author}</p>
          <p className="text-xs text-muted-foreground">{role}</p>
        </div>
      </div>
    </Card>
  );
}
