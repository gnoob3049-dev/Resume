'use client';

import * as React from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ArrowLeft, Download, Lock, Sparkles, RefreshCw, ShieldCheck,
  Printer, Eye,
} from 'lucide-react';
import { PageShell } from '@/components/page-shell';
import { ScoreDisplay } from '@/components/score-display';
import { KeywordPanels } from '@/components/keyword-panels';
import { DensityHeatmap } from '@/components/density-heatmap';
import { SuggestionsPanel } from '@/components/suggestions-panel';
import { KeywordChart } from '@/components/keyword-chart';
import { SectionAnalyzer } from '@/components/section-analyzer';
import { JobHighlighter } from '@/components/job-highlighter';
import { ScoreHistory } from '@/components/score-history';
import { ResumeEditor } from '@/components/resume-editor';
import { PrintHeader } from '@/components/print-header';
import { UnlockDialog } from '@/components/unlock-dialog';
import { ShareButton, decodeSharedResult } from '@/components/share-button';
import { ExportButton } from '@/components/export-button';
import { SaveButton, SavedAnalysesDialog } from '@/components/saved-analyses';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { useAtsStore, isPaid } from '@/lib/store';
import { scoreBand, analyze, type ScoreResult } from '@/lib/keywords';

export default function ResultPage() {
  const router = useRouter();
  const storeResult = useAtsStore((s) => s.result);
  const resumeText = useAtsStore((s) => s.resumeText);
  const jobText = useAtsStore((s) => s.jobText);
  const paidTier = useAtsStore((s) => s.paidTier);
  const setInputs = useAtsStore((s) => s.setInputs);
  const setResult = useAtsStore((s) => s.setResult);
  const [unlockOpen, setUnlockOpen] = React.useState(false);

  // Re-analyze with edited resume text (from the resume editor).
  const handleReanalyze = React.useCallback(
    (newResumeText: string) => {
      if (!jobText) return;
      const newResult = analyze(newResumeText, jobText);
      setInputs(newResumeText, jobText);
      setResult(newResult);
    },
    [jobText, setInputs, setResult]
  );

  // Keyboard shortcut listeners (print, edit, unlock).
  React.useEffect(() => {
    const onPrint = () => window.print();
    const onUnlock = () => setUnlockOpen(true);
    const onEdit = () => {
      // Click the "Edit & re-score" button if present.
      const btn = document.querySelector('[data-action="edit-resume"]') as HTMLButtonElement | null;
      btn?.click();
      btn?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    };
    window.addEventListener('ats-print', onPrint);
    window.addEventListener('ats-unlock', onUnlock);
    window.addEventListener('ats-edit', onEdit);
    return () => {
      window.removeEventListener('ats-print', onPrint);
      window.removeEventListener('ats-unlock', onUnlock);
      window.removeEventListener('ats-edit', onEdit);
    };
  }, [setUnlockOpen]);

  const paid = isPaid(paidTier);

  // Check for a shared result in the URL hash, or fall back to the store.
  const [sharedResult] = React.useState<ScoreResult | null>(() => {
    if (typeof window === 'undefined') return null;
    return decodeSharedResult(window.location.hash);
  });
  const result = sharedResult ?? storeResult;
  const isShared = !!sharedResult;

  // Record this analysis in the score history (client-side only, not for shared results).
  React.useEffect(() => {
    if (isShared || !storeResult) return;
    // Dynamic import to avoid circular deps and keep the bundle lean.
    import('@/hooks/use-score-history').then(({ addScoreEntry, deriveLabel }) => {
      addScoreEntry({
        score: storeResult.score,
        presentCount: storeResult.present.length,
        totalKeywords: storeResult.totalKeywords,
        label: deriveLabel(jobText),
      });
    });
  }, [storeResult, isShared, jobText]);

  // No result (direct visit / refresh) — show empty state.
  if (!result) {
    return (
      <PageShell>
        <div className="mx-auto flex min-h-[60vh] max-w-md flex-col items-center justify-center px-4 text-center">
          <div className="mb-4 flex size-16 items-center justify-center rounded-2xl bg-muted">
            <Sparkles className="size-7 text-muted-foreground" />
          </div>
          <h1 className="text-xl font-bold">No analysis to show yet</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Your analysis runs in your browser and isn't stored on a server, so
            it disappears when you refresh. Run a new one to see your score.
          </p>
          <Button asChild className="mt-6 gap-2 bg-emerald-600 text-white hover:bg-emerald-700">
            <Link href="/">
              <ArrowLeft className="size-4" /> Back to analyzer
            </Link>
          </Button>
        </div>
      </PageShell>
    );
  }

  const { score, present, missing, suggestions, totalKeywords } = result;
  const band = scoreBand(score);

  // Count partial/synonym matches for the summary.
  const partialCount = present.filter((k) => k.matchStrength === 'partial').length;
  const synonymCount = present.filter((k) => k.matchStrength === 'synonym').length;

  return (
    <PageShell>
      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
        {/* Print-only branded header */}
        <PrintHeader
          score={score}
          totalKeywords={totalKeywords}
          presentCount={present.length}
          missingCount={missing.length}
        />

        {/* Top bar */}
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3 print:hidden">
          <Button asChild variant="ghost" size="sm" className="gap-1.5">
            <Link href="/">
              <ArrowLeft className="size-4" /> New analysis
            </Link>
          </Button>
          <div className="flex items-center gap-2">
            {!isShared && <SavedAnalysesDialog />}
            {!isShared && <SaveButton resumeText={resumeText} jobText={jobText} result={result} />}
            {!isShared && <ShareButton result={result} />}
            {!isShared && <ExportButton result={result} paid={paid} />}
            <Button
              variant="outline"
              size="sm"
              className="gap-1.5"
              onClick={() => window.print()}
            >
              <Download className="size-4" />
              Download PDF
            </Button>
            {!paid && (
              <Button
                size="sm"
                className="gap-1.5 bg-emerald-600 text-white hover:bg-emerald-700"
                onClick={() => setUnlockOpen(true)}
              >
                <Lock className="size-4" /> Unlock for $1
              </Button>
            )}
          </div>
        </div>

        {/* Shared-result notice */}
        {isShared && (
          <Card className="mb-4 border-violet-200/60 bg-violet-50/40 dark:border-violet-900/50 dark:bg-violet-950/20">
            <CardContent className="flex items-center gap-3 p-4">
              <Share2Icon className="size-4 text-violet-600" />
              <p className="text-sm text-violet-700 dark:text-violet-300">
                You're viewing a shared result.{' '}
                <Link href="/" className="font-medium underline underline-offset-2 hover:text-violet-900 dark:hover:text-violet-100">
                  Run your own analysis →
                </Link>
              </p>
            </CardContent>
          </Card>
        )}

        {/* Score card */}
        <Card className="overflow-hidden">
          <CardContent className="p-6 sm:p-8">
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h1 className="text-2xl font-bold tracking-tight">Your ATS keyword report</h1>
                <p className="text-sm text-muted-foreground">
                  Computed locally in your browser · {present.length} of{' '}
                  {totalKeywords} job keywords found
                  {synonymCount > 0 && (
                    <span className="text-teal-600 dark:text-teal-400">
                      {' '}({synonymCount} synonym{synonymCount > 1 ? 's' : ''})
                    </span>
                  )}
                  {partialCount > 0 && (
                    <span className="text-amber-600 dark:text-amber-400">
                      {' '}({partialCount} partial match{partialCount > 1 ? 'es' : ''})
                    </span>
                  )}
                </p>
              </div>
              {paid ? (
                <Badge className="gap-1 border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-900 dark:bg-emerald-950 dark:text-emerald-300">
                  <ShieldCheck className="size-3" />
                  {paidTier === 'pro' ? 'Pro unlocked' : paidTier === 'supporter' ? 'Supporter unlocked' : 'Lifetime unlocked'}
                </Badge>
              ) : (
                <Badge variant="outline" className="gap-1 text-muted-foreground">
                  <Eye className="size-3" /> Free preview · {5} of {missing.length} missing shown
                </Badge>
              )}
            </div>

            <ScoreDisplay
              score={score}
              totalKeywords={totalKeywords}
              presentCount={present.length}
              missingCount={missing.length}
            />

            <Separator className="my-6" />

            <div className="grid gap-3 sm:grid-cols-3">
              <Insight
                title="Top priority"
                body={
                  missing[0]
                    ? `Add "${missing[0].keyword}" — it appears ${missing[0].frequency}× in the job description but not in your resume.`
                    : 'Your resume covers every detected keyword. Tighten phrasing and quantified impact next.'
                }
              />
              <Insight
                title="Score band"
                body={`${band.label} (${score}/100). ${
                  band.tone === 'low'
                    ? 'Focus on the high-frequency missing keywords first.'
                    : band.tone === 'mid'
                    ? 'You are close — a few key terms would push you into a strong match.'
                    : 'Strong coverage. Tailor phrasing and quantified outcomes to stand out.'
                }`}
              />
              <Insight
                title="Privacy"
                body="This report was generated entirely on your device. Neither your resume nor the job description was sent anywhere."
              />
            </div>
          </CardContent>
        </Card>

        {/* Suggestions panel */}
        {suggestions.length > 0 && (
          <div className="mt-6">
            <SuggestionsPanel
              suggestions={suggestions}
              paid={paid}
              onUnlock={() => setUnlockOpen(true)}
            />
          </div>
        )}

        {/* Keyword panels */}
        <div className="mt-6">
          <KeywordPanels
            present={present}
            missing={missing}
            paid={paid}
            onUnlock={() => setUnlockOpen(true)}
          />
        </div>

        {/* Keyword frequency chart */}
        <div className="mt-6">
          <KeywordChart
            present={present}
            missing={missing}
            paid={paid}
            onUnlock={() => setUnlockOpen(true)}
          />
        </div>

        {/* Section analyzer (score by resume section) */}
        {!isShared && (
          <div className="mt-6">
            <SectionAnalyzer
              present={present}
              totalKeywords={totalKeywords}
              resumeText={resumeText}
              paid={paid}
              onUnlock={() => setUnlockOpen(true)}
            />
          </div>
        )}

        {/* Job description highlighter */}
        {!isShared && jobText && (
          <div className="mt-6">
            <JobHighlighter
              jobText={jobText}
              present={present}
              missing={missing}
              paid={paid}
              onUnlock={() => setUnlockOpen(true)}
            />
          </div>
        )}

        {/* Density heatmap (paid) */}
        {!isShared && (
          <div className="mt-6">
            <DensityHeatmap
              resumeText={resumeText}
              present={present}
              paid={paid}
              onUnlock={() => setUnlockOpen(true)}
            />
          </div>
        )}

        {/* Score history (client-side trend) */}
        {!isShared && (
          <div className="mt-6">
            <ScoreHistory currentScore={score} />
          </div>
        )}

        {/* Resume editor with live re-score */}
        {!isShared && (
          <div className="mt-6">
            <ResumeEditor
              resumeText={resumeText}
              jobText={jobText}
              currentScore={score}
              onReanalyze={handleReanalyze}
            />
          </div>
        )}

        {/* Unlock CTA banner (free users) */}
        {!paid && (
          <Card className="mt-6 overflow-hidden border-emerald-300 bg-gradient-to-br from-emerald-50 to-teal-50 dark:border-emerald-900 dark:from-emerald-950/40 dark:to-teal-950/30">
            <CardContent className="flex flex-col items-start gap-4 p-6 sm:flex-row sm:items-center sm:justify-between sm:p-8">
              <div className="flex items-start gap-3">
                <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-emerald-600 text-white shadow-sm">
                  <Sparkles className="size-5" />
                </span>
                <div>
                  <h3 className="text-lg font-bold">
                    Unlock everything for $1 — once, forever.
                  </h3>
                  <p className="mt-1 text-sm text-muted-foreground">
                    Reveal all {missing.length} missing keywords with frequency,
                    placement tips, the density heatmap, and clean PDF export. No subscription.
                  </p>
                </div>
              </div>
              <Button
                size="lg"
                className="shrink-0 gap-2 bg-emerald-600 text-white shadow-md hover:bg-emerald-700"
                onClick={() => setUnlockOpen(true)}
              >
                <Lock className="size-4" /> Unlock for $1
              </Button>
            </CardContent>
          </Card>
        )}

        {/* Footer actions */}
        <div className="mt-8 flex flex-wrap items-center justify-between gap-3 print:hidden">
          <Button asChild variant="ghost" size="sm" className="gap-1.5">
            <Link href="/">
              <RefreshCw className="size-4" /> Analyze another resume
            </Link>
          </Button>
          <div className="flex items-center gap-2">
            {!isShared && <ShareButton result={result} />}
            {!isShared && <ExportButton result={result} paid={paid} />}
            <Button
              variant="outline"
              size="sm"
              className="gap-1.5"
              onClick={() => window.print()}
            >
              <Printer className="size-4" /> Print / Save as PDF
            </Button>
          </div>
        </div>

        {/* Free-user watermark for PDF export */}
        {!paid && (
          <p className="mt-4 text-center text-[11px] text-muted-foreground print:block">
            Generated with ATS Match (free) — unlock at atsmatch.app for the full
            report. Score: {score}/100.
          </p>
        )}
      </div>

      <UnlockDialog bare open={unlockOpen} onOpenChange={setUnlockOpen} />
    </PageShell>
  );
}

function Share2Icon({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <circle cx="18" cy="5" r="3" />
      <circle cx="6" cy="12" r="3" />
      <circle cx="18" cy="19" r="3" />
      <line x1="8.59" y1="13.51" x2="15.42" y2="17.49" />
      <line x1="15.41" y1="6.51" x2="8.59" y2="10.49" />
    </svg>
  );
}

function Insight({ title, body }: { title: string; body: string }) {
  return (
    <div className="rounded-xl border bg-muted/20 p-4">
      <h4 className="text-xs font-semibold uppercase tracking-wide text-emerald-700 dark:text-emerald-400">
        {title}
      </h4>
      <p className="mt-1.5 text-sm leading-relaxed text-foreground/90">{body}</p>
    </div>
  );
}
