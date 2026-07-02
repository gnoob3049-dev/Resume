'use client';

import { ShieldCheck, Lock, Zap, CheckCircle2, FileSearch, KeyRound, Download, TrendingUp, Clock, Fingerprint, Sparkles } from 'lucide-react';
import { PageShell } from '@/components/page-shell';
import { AnalyzeForm } from '@/components/analyze-form';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';

export default function Home() {

  return (
    <PageShell>
      {/* ----------------------------------------------------------------- */}
      {/* HERO + ANALYZER                                                    */}
      {/* ----------------------------------------------------------------- */}
      <section className="relative overflow-hidden">
        {/* Animated background mesh */}
        <div className="pointer-events-none absolute inset-0 -z-10">
          <div className="animate-mesh-drift absolute -top-32 left-1/3 size-[600px] rounded-full bg-emerald-500/8 blur-[100px]" />
          <div className="animate-mesh-drift absolute right-[-15%] top-32 size-[450px] rounded-full bg-teal-400/8 blur-[80px] [animation-delay:5s] [animation-direction:reverse]" />
          <div className="animate-mesh-drift absolute left-[-10%] bottom-10 size-[350px] rounded-full bg-cyan-400/6 blur-[90px] [animation-delay:10s]" />
          <div
            className="absolute inset-0 opacity-[0.35] dark:opacity-[0.2]"
            style={{
              backgroundImage:
                'radial-gradient(circle at 1px 1px, oklch(0.5 0.02 260 / 0.08) 1px, transparent 0)',
              backgroundSize: '24px 24px',
            }}
          />
        </div>

        <div className="mx-auto max-w-6xl px-4 pb-10 pt-12 sm:px-6 sm:pt-16">
          <div className="mx-auto max-w-3xl text-center">
            {/* Privacy badge */}
            <div className="mb-5 flex items-center justify-center gap-2 animate-in fade-in slide-in-from-top-2 duration-500">
              <Badge className="gap-1.5 rounded-full border-emerald-200/80 bg-emerald-50/80 px-3.5 py-1 text-emerald-700 shadow-sm backdrop-blur-sm dark:border-emerald-800/50 dark:bg-emerald-950/60 dark:text-emerald-300">
                <Lock className="size-3" /> 100% client-side · your resume never leaves the browser
              </Badge>
            </div>

            {/* Headline */}
            <h1 className="text-balance text-4xl font-extrabold leading-[1.05] tracking-tight sm:text-5xl md:text-6xl animate-in fade-in slide-in-from-bottom-3 duration-700">
              See which keywords your resume is{' '}
              <span className="relative whitespace-nowrap">
                <span className="text-gradient-brand">missing</span>
                <svg
                  className="absolute -bottom-1.5 left-0 w-full text-emerald-400/70"
                  viewBox="0 0 200 8"
                  preserveAspectRatio="none"
                >
                  <path d="M2 5 C 50 1, 150 1, 198 5" stroke="currentColor" strokeWidth="3" fill="none" strokeLinecap="round" />
                </svg>
              </span>
              .
              <br />
              <span className="text-gradient-brand">Free, forever.</span>
            </h1>

            {/* Subheadline */}
            <p className="mx-auto mt-5 max-w-2xl text-pretty text-base text-muted-foreground sm:text-lg animate-in fade-in slide-in-from-bottom-2 duration-700 [animation-delay:100ms]">
              Paste your resume and a job description. Get an honest ATS keyword
              score in ~50 milliseconds — no AI fluff, no subscription, no data
              sent to a server. Completely free, unlimited analyses.
            </p>

            {/* Trust signals */}
            <div className="mt-6 flex flex-wrap items-center justify-center gap-x-4 gap-y-2 animate-in fade-in duration-700 [animation-delay:200ms]">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-border/60 bg-background/60 px-3 py-1 text-xs text-muted-foreground backdrop-blur-sm">
                <Zap className="size-3.5 text-emerald-600" /> Runs in your browser
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-border/60 bg-background/60 px-3 py-1 text-xs text-muted-foreground backdrop-blur-sm">
                <ShieldCheck className="size-3.5 text-emerald-600" /> No account needed
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-border/60 bg-background/60 px-3 py-1 text-xs text-muted-foreground backdrop-blur-sm">
                <CheckCircle2 className="size-3.5 text-emerald-600" /> Unlimited analyses
              </span>
            </div>
          </div>

          {/* Analyzer */}
          <div className="mx-auto mt-10 max-w-5xl animate-in fade-in slide-in-from-bottom-4 duration-700 [animation-delay:300ms]">
            <AnalyzeForm />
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
      <section className="border-y bg-gradient-to-r from-emerald-600 via-emerald-500 to-teal-600 text-white">
        <div className="mx-auto grid max-w-6xl grid-cols-1 divide-y divide-white/15 sm:grid-cols-3 sm:divide-x sm:divide-y-0">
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
            <Badge variant="outline" className="mb-3 rounded-full text-emerald-700 dark:text-emerald-400">
              From real job seekers
            </Badge>
            <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">
              Honest feedback, no marketing fluff
            </h2>
          </div>
          <div className="grid gap-5 md:grid-cols-3">
            <Testimonial
              quote="I paid $49/mo for Jobscan for a year. This does the same thing for free. I'm annoyed I didn't find it sooner."
              author="Maya R."
              role="Frontend Engineer"
              avatar="M"
              delay={0}
            />
            <Testimonial
              quote="The keyword highlighter is genius — I can see exactly where the keywords are in the job posting. No more guessing."
              author="Devon K."
              role="Product Designer"
              avatar="D"
              delay={100}
            />
            <Testimonial
              quote="Loved that my resume never left my browser. The live editor let me iterate until I hit 85%. Got 3 interviews that week."
              author="Priya S."
              role="Data Analyst"
              avatar="P"
              delay={200}
            />
          </div>
        </div>
      </section>

      {/* ----------------------------------------------------------------- */}
      {/* HOW IT WORKS                                                       */}
      {/* ----------------------------------------------------------------- */}
      <section id="how" className="scroll-mt-20 border-t bg-muted/15">
        <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20">
          <div className="mx-auto max-w-2xl text-center">
            <Badge variant="outline" className="mb-4 rounded-full text-emerald-700 dark:text-emerald-400">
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
              body="Get a transparent 0–100 ATS score, every missing keyword with placement tips, a density heatmap, and a clean PDF export — all completely free."
              accent="cyan"
            />
          </div>

          {/* CTA card */}
          <Card className="mt-10 overflow-hidden border-emerald-200/40 bg-gradient-to-br from-emerald-50/50 to-teal-50/30 p-6 dark:border-emerald-900/40 dark:from-emerald-950/15 dark:to-teal-950/10">
            <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-start gap-3">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 text-white shadow-md shadow-emerald-600/20">
                  <Download className="size-5" />
                </span>
                <div>
                  <h3 className="font-semibold">Ready to see your gaps?</h3>
                  <p className="text-sm text-muted-foreground">
                    Unlimited analyses, completely free. No account needed.
                  </p>
                </div>
              </div>
              <Button
                onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                className="btn-shimmer gap-2 bg-gradient-to-r from-emerald-600 to-teal-600 text-white shadow-md shadow-emerald-600/20 hover:shadow-lg hover:shadow-emerald-600/30"
              >
                Analyze my resume
              </Button>
            </div>
          </Card>
        </div>
      </section>



      {/* ----------------------------------------------------------------- */}
      {/* FAQ                                                                */}
      {/* ----------------------------------------------------------------- */}
      <section id="faq" className="scroll-mt-20 border-t bg-muted/15">
        <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6 sm:py-20">
          <div className="text-center">
            <Badge variant="outline" className="mb-4 rounded-full text-emerald-700 dark:text-emerald-400">
              FAQ
            </Badge>
            <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
              Frequently asked
            </h2>
            <p className="mt-3 text-muted-foreground">
              The honest answers you won't get from paid tools.
            </p>
          </div>
          <div className="mt-10 space-y-3">
            <Faq q="Does my resume get sent to a server?">
              No. The keyword extraction and scoring run entirely in your browser
              as TypeScript. Your resume text and the job description never touch
              our server.
            </Faq>
            <Faq q="Why is this free? What's the catch?">
              There's no catch. Keyword matching is genuinely
              simple — count the words, compare the sets. We built this as a free
              tool for job seekers who deserve transparent ATS feedback without
              paying subscription fees.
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
            <Faq q="Do I need an account?">
              No. Just paste your resume and job description and click analyze.
              No sign-up, no email, no account needed.
            </Faq>
            <Faq q="Can I analyze multiple resumes / job postings?">
              Yes — unlimited. Run as many analyses as you want, forever, for free.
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
      <section className="relative overflow-hidden border-t bg-gradient-to-br from-emerald-600 via-emerald-500 to-teal-600 text-white">
        {/* Animated background mesh */}
        <div className="pointer-events-none absolute inset-0">
          <div className="animate-mesh-drift absolute -left-20 -top-20 size-[400px] rounded-full bg-white/5 blur-[60px]" />
          <div className="animate-mesh-drift absolute -right-10 bottom-0 size-[300px] rounded-full bg-teal-300/10 blur-[50px] [animation-delay:7s] [animation-direction:reverse]" />
          <div
            className="absolute inset-0 opacity-15"
            style={{
              backgroundImage:
                'radial-gradient(circle at 1px 1px, white 1px, transparent 0)',
              backgroundSize: '26px 26px',
            }}
          />
        </div>
        <div className="relative mx-auto max-w-3xl px-4 py-16 text-center sm:px-6 sm:py-20">
          <h2 className="text-3xl font-extrabold tracking-tight sm:text-4xl">
            Stop guessing. Start matching.
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-emerald-50/90">
            See exactly which keywords your resume is missing — completely free,
            forever. No subscription, no AI fluff, no data leaving your
            browser.
          </p>
          <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Button
              size="lg"
              onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
              className="btn-shimmer gap-2 bg-white text-emerald-700 shadow-lg shadow-emerald-900/20 hover:bg-emerald-50 hover:shadow-xl"
            >
              <Sparkles className="size-4" />
              Analyze my resume — free
            </Button>
          </div>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs text-emerald-100/70">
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

    </PageShell>
  );
}

function StatPill({ icon, value, label }: { icon: React.ReactNode; value: string; label: string }) {
  return (
    <div className="flex items-center justify-center gap-4 px-6 py-5 sm:py-4">
      <span className="opacity-80">{icon}</span>
      <div>
        <div className="text-xl font-bold tabular-nums tracking-tight">{value}</div>
        <div className="text-xs font-medium opacity-75">{label}</div>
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
    emerald: 'bg-gradient-to-br from-emerald-500 to-emerald-600 shadow-emerald-600/25',
    teal: 'bg-gradient-to-br from-teal-500 to-teal-600 shadow-teal-600/25',
    cyan: 'bg-gradient-to-br from-cyan-500 to-cyan-600 shadow-cyan-600/25',
  };
  const numMap = {
    emerald: 'text-emerald-600/10 dark:text-emerald-400/10',
    teal: 'text-teal-600/10 dark:text-teal-400/10',
    cyan: 'text-cyan-600/10 dark:text-cyan-400/10',
  };

  return (
    <Card className="group relative overflow-hidden p-6 hover:shadow-lg hover:-translate-y-1 hover:border-emerald-200/60 dark:hover:border-emerald-900/50">
      {/* Subtle gradient top accent */}
      <div className={`absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r ${
        accent === 'emerald' ? 'from-emerald-400/0 via-emerald-500/60 to-emerald-400/0'
        : accent === 'teal' ? 'from-teal-400/0 via-teal-500/60 to-teal-400/0'
        : 'from-cyan-400/0 via-cyan-500/60 to-cyan-400/0'
      }`} />
      {/* Connector line (visible only on md+) */}
      {n < 3 && (
        <div className="absolute right-0 top-1/2 hidden h-[2px] w-5 -translate-y-1/2 translate-x-full bg-border md:block" />
      )}
      <div className="mb-4 flex items-center justify-between">
        <span className={`flex size-11 items-center justify-center rounded-xl text-white shadow-lg ${bgMap[accent]} transition-all duration-300 group-hover:scale-110 group-hover:shadow-xl`}>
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
    <details className="group rounded-xl border bg-card p-5 transition-all duration-300 hover:shadow-md hover:border-emerald-200/40 dark:hover:border-emerald-900/40 [&_summary]:cursor-pointer">
      <summary className="flex items-center justify-between gap-3 font-medium marker:content-['']">
        <span>{q}</span>
        <span className="ml-auto flex size-6 shrink-0 items-center justify-center rounded-full border text-xs text-emerald-600 transition-all duration-300 group-open:bg-gradient-to-br group-open:from-emerald-500 group-open:to-teal-600 group-open:text-white group-open:border-transparent group-open:shadow-md group-open:shadow-emerald-600/20">
          <span className="transition-transform duration-300 group-open:rotate-45">+</span>
        </span>
      </summary>
      <p className="mt-3 text-sm leading-relaxed text-muted-foreground animate-in fade-in slide-in-from-top-1 duration-300">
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
  delay = 0,
}: {
  quote: string;
  author: string;
  role: string;
  avatar: string;
  delay?: number;
}) {
  return (
    <Card
      className="group flex flex-col overflow-hidden p-5 hover:shadow-lg hover:-translate-y-0.5 hover:border-emerald-200/50 dark:hover:border-emerald-900/40"
      style={{ animationDelay: `${delay}ms` }}
    >
      {/* Gradient top accent */}
      <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-emerald-400/0 via-emerald-500/30 to-teal-400/0 opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
      <div className="mb-3 flex gap-0.5 text-amber-400">
        {Array.from({ length: 5 }).map((_, i) => (
          <span key={i} className="text-sm">★</span>
        ))}
      </div>
      <p className="flex-1 text-sm leading-relaxed text-foreground/90">"{quote}"</p>
      <div className="mt-4 flex items-center gap-3">
        <span className="flex size-9 items-center justify-center rounded-full bg-gradient-to-br from-emerald-500 to-teal-500 text-sm font-bold text-white shadow-md shadow-emerald-600/20">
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
