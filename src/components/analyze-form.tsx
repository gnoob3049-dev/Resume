'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import { Sparkles, Loader2, ArrowRight, Lock, Wand2, FileText, Briefcase } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { PdfUploader } from '@/components/pdf-uploader';
import { LiveScorePreview } from '@/components/live-score-preview';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';
import { analyze } from '@/lib/keywords';
import { useAtsStore } from '@/lib/store';
import { readUnlockKey } from '@/hooks/use-unlock';
import { SAMPLE_RESUME, SAMPLE_JOB } from '@/lib/sample-data';
import { cn } from '@/lib/utils';

interface Props {
  onBlocked?: () => void;
}

export function AnalyzeForm({ onBlocked }: Props) {
  const router = useRouter();
  const setInputs = useAtsStore((s) => s.setInputs);
  const setResult = useAtsStore((s) => s.setResult);
  const anonCookie = useAtsStore((s) => s.anonCookie);
  const paidTier = useAtsStore((s) => s.paidTier);

  const [resume, setResume] = React.useState('');
  const [job, setJob] = React.useState('');
  const [loading, setLoading] = React.useState(false);
  const resumeRef = React.useRef<HTMLTextAreaElement>(null);

  const resumeWords = resume.trim() ? resume.trim().split(/\s+/).length : 0;
  const jobWords = job.trim() ? job.trim().split(/\s+/).length : 0;
  const bothFilled = resume.trim().length > 30 && job.trim().length > 30;

  function loadSample() {
    setResume(SAMPLE_RESUME);
    setJob(SAMPLE_JOB);
    toast.success('Sample resume & job description loaded.');
  }

  // Stable ref to handleAnalyze so the keyboard listener doesn't go stale.
  const analyzeRef = React.useRef<() => void>(() => {});
  analyzeRef.current = handleAnalyze;
  const sampleRef = React.useRef<() => void>(() => {});
  sampleRef.current = loadSample;

  // Listen for keyboard shortcut events.
  React.useEffect(() => {
    const onAnalyze = () => analyzeRef.current();
    const onSample = () => sampleRef.current();
    const onFocus = () => {
      resumeRef.current?.focus();
      resumeRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    };
    window.addEventListener('ats-analyze', onAnalyze);
    window.addEventListener('ats-sample', onSample);
    window.addEventListener('ats-focus-input', onFocus);
    return () => {
      window.removeEventListener('ats-analyze', onAnalyze);
      window.removeEventListener('ats-sample', onSample);
      window.removeEventListener('ats-focus-input', onFocus);
    };
  }, []);

  async function handleAnalyze() {
    if (!resume.trim() || !job.trim()) {
      toast.error('Paste both your resume and the job description.');
      return;
    }
    if (resume.trim().length < 30 || job.trim().length < 30) {
      toast.error('Please add a bit more text for a useful analysis.');
      return;
    }

    setLoading(true);
    try {
      // 1) Server-side usage gate (1 free analysis/day). Paid users bypass.
      const unlockKey = readUnlockKey();
      const usageRes = await fetch('/api/usage', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          anonymous_cookie: anonCookie,
          action: 'increment',
          unlock_key: unlockKey,
        }),
      });
      const usage = (await usageRes.json()) as {
        blocked: boolean;
        paid: boolean;
        remaining: number;
        count: number;
        limit: number;
      };

      if (usage.blocked && !paidTier) {
        toast.error("You've used your free analysis today. Unlock for $1 to continue.", {
          duration: 5000,
        });
        onBlocked?.();
        setLoading(false);
        return;
      }

      // 2) Pure client-side analysis — text never leaves the browser.
      // A tiny artificial delay so the "Analyzing…" state is visible (~50ms).
      await new Promise((r) => setTimeout(r, 60));
      const result = analyze(resume, job);

      setInputs(resume, job);
      setResult(result);
      router.push('/result');
    } catch (e) {
      console.error(e);
      toast.error('Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="grid gap-5 lg:grid-cols-2">
      {/* Resume */}
      <div className={cn(
        'flex flex-col rounded-2xl border bg-card p-4 shadow-sm transition-all duration-300 sm:p-5',
        'hover:shadow-md hover:border-emerald-200/60 dark:hover:border-emerald-900/50',
        resume && 'border-emerald-200/60 dark:border-emerald-900/50'
      )}>
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <Label htmlFor="resume" className="flex items-center gap-2 text-sm font-semibold">
            <FileText className="size-4 text-emerald-600" />
            Your resume
          </Label>
          <div className="flex items-center gap-2">
            <PdfUploader
              onExtracted={(text) => setResume((prev) => (prev ? prev + '\n' + text : text))}
              disabled={loading}
            />
          </div>
        </div>
        <Textarea
          ref={resumeRef}
          id="resume"
          value={resume}
          onChange={(e) => setResume(e.target.value)}
          placeholder="Paste your resume text here, or upload a PDF above…"
          className="min-h-[260px] flex-1 resize-y font-mono text-[13px] leading-relaxed placeholder:text-muted-foreground/50"
          disabled={loading}
          spellCheck={false}
        />
        <div className="mt-2 flex items-center justify-between text-xs text-muted-foreground">
          <span className={cn(resumeWords > 0 && 'text-emerald-600 dark:text-emerald-400')}>
            {resumeWords} words
          </span>
          <button
            type="button"
            onClick={() => setResume('')}
            className="transition-colors hover:text-foreground"
            disabled={!resume || loading}
          >
            Clear
          </button>
        </div>
      </div>

      {/* Job description */}
      <div className={cn(
        'flex flex-col rounded-2xl border bg-card p-4 shadow-sm transition-all duration-300 sm:p-5',
        'hover:shadow-md hover:border-teal-200/60 dark:hover:border-teal-900/50',
        job && 'border-teal-200/60 dark:border-teal-900/50'
      )}>
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <Label htmlFor="job" className="flex items-center gap-2 text-sm font-semibold">
            <Briefcase className="size-4 text-teal-600" />
            Job description
          </Label>
          <Badge variant="outline" className="gap-1 text-emerald-700 dark:text-emerald-400">
            <Lock className="size-3" /> stays in browser
          </Badge>
        </div>
        <Textarea
          id="job"
          value={job}
          onChange={(e) => setJob(e.target.value)}
          placeholder="Paste the full job description here…"
          className="min-h-[260px] flex-1 resize-y font-mono text-[13px] leading-relaxed placeholder:text-muted-foreground/50"
          disabled={loading}
          spellCheck={false}
        />
        <div className="mt-2 flex items-center justify-between text-xs text-muted-foreground">
          <span className={cn(jobWords > 0 && 'text-teal-600 dark:text-teal-400')}>
            {jobWords} words
          </span>
          <button
            type="button"
            onClick={() => setJob('')}
            className="transition-colors hover:text-foreground"
            disabled={!job || loading}
          >
            Clear
          </button>
        </div>
      </div>

      {/* Live score preview (appears when both fields have enough text) */}
      <div className="lg:col-span-2">
        <LiveScorePreview resume={resume} job={job} />
      </div>

      {/* Action bar */}
      <div className="lg:col-span-2 flex flex-col items-center gap-3 sm:flex-row sm:justify-between">
        <button
          type="button"
          onClick={loadSample}
          className="inline-flex items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-emerald-600"
          disabled={loading}
        >
          <Wand2 className="size-4" />
          Try with sample data
        </button>

        <div className="flex flex-col items-center gap-2 sm:flex-row">
          {!paidTier && (
            <span className="text-xs text-muted-foreground">
              Free: 1 analysis/day · then{' '}
              <span className="font-semibold text-emerald-600">$1 lifetime</span>
            </span>
          )}
          <Button
            type="button"
            size="lg"
            onClick={handleAnalyze}
            disabled={loading || !bothFilled}
            className={cn(
              'gap-2 shadow-lg transition-all duration-300 sm:min-w-[220px]',
              bothFilled
                ? 'bg-emerald-600 text-white hover:bg-emerald-700 hover:shadow-xl hover:shadow-emerald-600/20'
                : 'bg-emerald-600/60 text-white/80'
            )}
          >
            {loading ? (
              <>
                <Loader2 className="size-4 animate-spin" />
                Analyzing…
              </>
            ) : (
              <>
                <Sparkles className="size-4" />
                Analyze My Resume
                <ArrowRight className="size-4" />
              </>
            )}
          </Button>
        </div>
      </div>
    </div>
  );
}
