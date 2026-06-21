'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import { Sparkles, Loader2, ArrowRight, Lock, Wand2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { PdfUploader } from '@/components/pdf-uploader';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';
import { analyze } from '@/lib/keywords';
import { useAtsStore } from '@/lib/store';
import { readUnlockKey } from '@/hooks/use-unlock';
import { SAMPLE_RESUME, SAMPLE_JOB } from '@/lib/sample-data';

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

  const resumeWords = resume.trim() ? resume.trim().split(/\s+/).length : 0;
  const jobWords = job.trim() ? job.trim().split(/\s+/).length : 0;

  function loadSample() {
    setResume(SAMPLE_RESUME);
    setJob(SAMPLE_JOB);
    toast.success('Sample resume & job description loaded.');
  }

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
      <div className="flex flex-col rounded-2xl border bg-card p-4 shadow-sm sm:p-5">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <Label htmlFor="resume" className="text-sm font-semibold">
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
          id="resume"
          value={resume}
          onChange={(e) => setResume(e.target.value)}
          placeholder="Paste your resume text here, or upload a PDF above…"
          className="min-h-[260px] flex-1 resize-y font-mono text-[13px] leading-relaxed"
          disabled={loading}
          spellCheck={false}
        />
        <div className="mt-2 flex items-center justify-between text-xs text-muted-foreground">
          <span>{resumeWords} words</span>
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
      <div className="flex flex-col rounded-2xl border bg-card p-4 shadow-sm sm:p-5">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <Label htmlFor="job" className="text-sm font-semibold">
            Job description
          </Label>
          <Badge variant="outline" className="gap-1 text-emerald-700 dark:text-emerald-400">
            <Lock className="size-3" /> stays in your browser
          </Badge>
        </div>
        <Textarea
          id="job"
          value={job}
          onChange={(e) => setJob(e.target.value)}
          placeholder="Paste the full job description here…"
          className="min-h-[260px] flex-1 resize-y font-mono text-[13px] leading-relaxed"
          disabled={loading}
          spellCheck={false}
        />
        <div className="mt-2 flex items-center justify-between text-xs text-muted-foreground">
          <span>{jobWords} words</span>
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

      {/* Action bar */}
      <div className="lg:col-span-2 flex flex-col items-center gap-3 sm:flex-row sm:justify-between">
        <button
          type="button"
          onClick={loadSample}
          className="inline-flex items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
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
            disabled={loading}
            className="gap-2 bg-emerald-600 text-white shadow-md hover:bg-emerald-700 sm:min-w-[220px]"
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
