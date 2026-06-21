'use client';

import Link from 'next/link';
import {
  ArrowLeft, BookOpen, Keyboard, ShieldCheck, CreditCard, Zap,
  HelpCircle, Lightbulb, Download, Share2, Swords, Pencil, History,
} from 'lucide-react';
import { PageShell } from '@/components/page-shell';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

const GUIDES = [
  {
    icon: <Zap className="size-5" />,
    title: 'Getting started',
    desc: 'Paste your resume and a job description, then click Analyze. Your ATS score appears in ~50ms.',
  },
  {
    icon: <Pencil className="size-5" />,
    title: 'Editing your resume',
    desc: 'On the result page, click "Edit & re-score" to tweak your resume and see the score update live.',
  },
  {
    icon: <Swords className="size-5" />,
    title: 'Comparing jobs',
    desc: 'Use the Compare page to test your resume against up to 5 jobs and find your best match.',
  },
  {
    icon: <Download className="size-5" />,
    title: 'Exporting your report',
    desc: 'Download your analysis as CSV, JSON, or a print-optimized PDF with a branded header.',
  },
  {
    icon: <Share2 className="size-5" />,
    title: 'Sharing results',
    desc: 'Click "Share result" to copy a link that encodes your full analysis — no server storage needed.',
  },
  {
    icon: <History className="size-5" />,
    title: 'Tracking progress',
    desc: 'Your score history is saved locally. Run multiple analyses to see your trend over time.',
  },
];

const FAQS = [
  {
    q: 'Is my resume data safe?',
    a: 'Yes. The entire keyword extraction and scoring algorithm runs in your browser as TypeScript. Your resume text and the job description never leave your device. The only data stored server-side are unlock records (email + unlock key) and an anonymous daily-usage counter.',
  },
  {
    q: 'How is the ATS score calculated?',
    a: 'We extract meaningful keywords and phrases (unigrams + bigrams/trigrams) from the job description, deduplicate so phrases win over their parts, then score your resume by the frequency-weighted percentage of those keywords it contains. Exact matches count 100%, synonym matches (e.g. JS = JavaScript) count 75%, and partial/stemmed matches (e.g. engineer = engineering) count 50%.',
  },
  {
    q: 'What\'s the difference between free and paid?',
    a: 'Free: 1 analysis per day, top 5 missing keywords shown (rest blurred), no frequency counts, no density heatmap, watermarked PDF. Paid ($1 lifetime): unlimited analyses, all missing keywords with frequency, density heatmap, section analyzer, clean PDF export, CSV/JSON export.',
  },
  {
    q: 'How do I unlock the full report?',
    a: 'Click any "Unlock for $1" button. Enter your email, pay $1 via Stripe (or use demo mode), and we\'ll email you a one-click unlock link. Click it once and a 30-day cookie unlocks all features on that device.',
  },
  {
    q: 'Can I use this on multiple devices?',
    a: 'The unlock link works on any device — just open the email link on each device you want to unlock. The cookie lasts 30 days, after which you can click the link again to re-unlock.',
  },
  {
    q: 'Why is my score different from other ATS tools?',
    a: 'Every ATS tool uses a different algorithm. Ours is transparent and reproducible: it counts keyword coverage weighted by frequency. We don\'t use AI or opaque scoring. If you want to understand exactly why your score is what it is, every keyword is listed with its match status and location.',
  },
  {
    q: 'What does "partial match" mean?',
    a: 'A partial match means your resume contains a word that shares the same root (stem) as a job keyword — e.g. the job says "engineering" and your resume says "engineer." These count at 50% weight because they\'re close but not exact.',
  },
  {
    q: 'What does "synonym" mean?',
    a: 'A synonym match means your resume uses a known alias of a job keyword — e.g. the job says "JavaScript" and your resume says "JS," or the job says "Kubernetes" and your resume says "K8s." These count at 75% weight.',
  },
];

export default function HelpPage() {
  return (
    <PageShell>
      <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 sm:py-10">
        {/* Header */}
        <div className="mb-8 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="flex size-10 items-center justify-center rounded-xl bg-emerald-600 text-white shadow-sm">
              <HelpCircle className="size-5" />
            </span>
            <div>
              <h1 className="text-xl font-bold tracking-tight">Help & Support</h1>
              <p className="text-sm text-muted-foreground">Guides, FAQs, and tips</p>
            </div>
          </div>
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
          >
            <ArrowLeft className="size-4" /> Back to app
          </Link>
        </div>

        {/* Quick start banner */}
        <Card className="mb-8 overflow-hidden border-emerald-200/60 bg-gradient-to-br from-emerald-50/60 to-teal-50/40 dark:border-emerald-900/50 dark:from-emerald-950/20 dark:to-teal-950/10">
          <CardContent className="flex flex-col items-start gap-4 p-6 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-3">
              <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-emerald-600 text-white shadow-sm">
                <Lightbulb className="size-5" />
              </span>
              <div>
                <h3 className="font-semibold">New here? Take the 60-second tour</h3>
                <p className="text-sm text-muted-foreground">
                  Learn the key features in 6 quick steps.
                </p>
              </div>
            </div>
            <button
              onClick={() => window.dispatchEvent(new CustomEvent('ats-start-tour'))}
              className="shrink-0 rounded-md bg-emerald-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition-transform hover:scale-105"
            >
              Start tour
            </button>
          </CardContent>
        </Card>

        {/* Guides grid */}
        <h2 className="mb-4 flex items-center gap-2 text-lg font-bold">
          <BookOpen className="size-5 text-emerald-600" />
          Guides
        </h2>
        <div className="mb-8 grid gap-4 sm:grid-cols-2">
          {GUIDES.map((g, i) => (
            <Card key={i} className="p-5 transition-shadow hover:shadow-md">
              <div className="mb-3 flex size-9 items-center justify-center rounded-lg bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-400">
                {g.icon}
              </div>
              <h3 className="text-sm font-semibold">{g.title}</h3>
              <p className="mt-1 text-sm text-muted-foreground">{g.desc}</p>
            </Card>
          ))}
        </div>

        {/* Keyboard shortcuts */}
        <h2 className="mb-4 flex items-center gap-2 text-lg font-bold">
          <Keyboard className="size-5 text-emerald-600" />
          Keyboard shortcuts
        </h2>
        <Card className="mb-8">
          <CardContent className="p-5">
            <p className="mb-4 text-sm text-muted-foreground">
              Press <kbd className="rounded border bg-muted px-1.5 py-0.5 font-mono text-xs">?</kbd> anywhere in the app to see all shortcuts.
            </p>
            <div className="grid gap-2 sm:grid-cols-2">
              {[
                { keys: '?', label: 'Show shortcuts' },
                { keys: 'A', label: 'Analyze' },
                { keys: 'S', label: 'Load sample data' },
                { keys: 'P', label: 'Print / PDF' },
                { keys: 'E', label: 'Edit resume' },
                { keys: 'U', label: 'Unlock dialog' },
                { keys: 'D', label: 'Toggle theme' },
                { keys: 'G H', label: 'Go home' },
              ].map((s, i) => (
                <div key={i} className="flex items-center gap-3 rounded-lg border bg-muted/20 p-2.5">
                  <kbd className="inline-flex h-6 min-w-6 items-center justify-center rounded border bg-background px-1.5 font-mono text-xs font-semibold shadow-sm">
                    {s.keys}
                  </kbd>
                  <span className="text-sm">{s.label}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* FAQ */}
        <h2 className="mb-4 flex items-center gap-2 text-lg font-bold">
          <HelpCircle className="size-5 text-emerald-600" />
          Frequently asked questions
        </h2>
        <div className="space-y-3">
          {FAQS.map((f, i) => (
            <details key={i} className="group rounded-xl border bg-card p-5 transition-colors hover:bg-muted/30 [&_summary]:cursor-pointer">
              <summary className="flex items-center justify-between gap-3 font-medium marker:content-['']">
                <span>{f.q}</span>
                <span className="ml-auto flex size-6 shrink-0 items-center justify-center rounded-full border text-xs text-emerald-600 transition-all group-open:bg-emerald-600 group-open:text-white">
                  <span className="transition-transform group-open:rotate-45">+</span>
                </span>
              </summary>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{f.a}</p>
            </details>
          ))}
        </div>

        {/* Trust badges */}
        <div className="mt-10 flex flex-wrap items-center justify-center gap-6 border-t pt-8 text-center">
          <div className="flex flex-col items-center gap-1">
            <ShieldCheck className="size-6 text-emerald-600" />
            <span className="text-xs font-medium">100% client-side</span>
          </div>
          <div className="flex flex-col items-center gap-1">
            <CreditCard className="size-6 text-emerald-600" />
            <span className="text-xs font-medium">$1 lifetime</span>
          </div>
          <div className="flex flex-col items-center gap-1">
            <Zap className="size-6 text-emerald-600" />
            <span className="text-xs font-medium">~50ms analysis</span>
          </div>
          <div className="flex flex-col items-center gap-1">
            <BookOpen className="size-6 text-emerald-600" />
            <span className="text-xs font-medium">Transparent scoring</span>
          </div>
        </div>
      </div>
    </PageShell>
  );
}
