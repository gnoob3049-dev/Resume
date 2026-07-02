'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import { Sparkles, Loader2, ArrowRight, Wand2, FileText, Briefcase, Lock } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { PdfUploader } from '@/components/pdf-uploader';
import { LiveScorePreview } from '@/components/live-score-preview';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';
import { analyze } from '@/lib/keywords';
import { useAtsStore } from '@/lib/store';
import { SAMPLE_RESUME, SAMPLE_JOB } from '@/lib/sample-data';
import { cn } from '@/lib/utils';

interface Props {
  onBlocked?: () => void;
}

export function AnalyzeForm({ onBlocked }: Props) {
  const router = useRouter();
  const setInputs = useAtsStore((s) => s.setInputs);
  const setResult = useAtsStore((s) => s.setResult);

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
      // Pure client-side analysis — text never leaves the browser.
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
        'group/card relative flex flex-col rounded-2xl border bg-card p-4 shadow-sm transition-all duration-300 sm:p-5',
        'hover:shadow-md',
        resume
          ? 'border-emerald-300/50 shadow-emerald-500/5 dark:border-emerald-800/40 dark:shadow-emerald-500/5'
          : 'hover:border-emerald-200/50 dark:hover:border-emerald-900/40'
      )}>
        {/* Top gradient accent when filled */}
        <div className={cn(
          'absolute top-0 left-0 right-0 h-[2px] rounded-t-2xl bg-gradient-to-r from-emerald-400/0 via-emerald-500/50 to-emerald-400/0 transition-opacity duration-500',
          resume ? 'opacity-100' : 'opacity-0 group-hover/card:opacity-60'
        )} />
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <Label htmlFor="resume" className="flex items-center gap-2 text-sm font-semibold">
            <span className="flex size-6 items-center justify-center rounded-lg bg-emerald-100 dark:bg-emerald-950">
              <FileText className="size-3.5 text-emerald-600 dark:text-emerald-400" />
            </span>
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
          className="min-h-[260px] flex-1 resize-y rounded-xl border-border/50 font-mono text-[13px] leading-relaxed placeholder:text-muted-foreground/40 focus:border-emerald-300/50 focus:ring-emerald-500/10 dark:focus:border-emerald-800/50"
          disabled={loading}
          spellCheck={false}
        />
        <div className="mt-2 flex items-center justify-between text-xs text-muted-foreground">
          <span className={cn(
            'tabular-nums transition-colors duration-300',
            resumeWords > 0 && 'font-medium text-emerald-600 dark:text-emerald-400'
          )}>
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
        'group/card relative flex flex-col rounded-2xl border bg-card p-4 shadow-sm transition-all duration-300 sm:p-5',
        'hover:shadow-md',
        job
          ? 'border-teal-300/50 shadow-teal-500/5 dark:border-teal-800/40 dark:shadow-teal-500/5'
          : 'hover:border-teal-200/50 dark:hover:border-teal-900/40'
      )}>
        {/* Top gradient accent when filled */}
        <div className={cn(
          'absolute top-0 left-0 right-0 h-[2px] rounded-t-2xl bg-gradient-to-r from-teal-400/0 via-teal-500/50 to-teal-400/0 transition-opacity duration-500',
          job ? 'opacity-100' : 'opacity-0 group-hover/card:opacity-60'
        )} />
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <Label htmlFor="job" className="flex items-center gap-2 text-sm font-semibold">
            <span className="flex size-6 items-center justify-center rounded-lg bg-teal-100 dark:bg-teal-950">
              <Briefcase className="size-3.5 text-teal-600 dark:text-teal-400" />
            </span>
            Job description
          </Label>
          <Badge variant="outline" className="gap-1 rounded-full text-emerald-700 dark:text-emerald-400">
            <Lock className="size-3" /> stays in browser
          </Badge>
        </div>
        <Textarea
          id="job"
          value={job}
          onChange={(e) => setJob(e.target.value)}
          placeholder="Paste the full job description here…"
          className="min-h-[260px] flex-1 resize-y rounded-xl border-border/50 font-mono text-[13px] leading-relaxed placeholder:text-muted-foreground/40 focus:border-teal-300/50 focus:ring-teal-500/10 dark:focus:border-teal-800/50"
          disabled={loading}
          spellCheck={false}
        />
        <div className="mt-2 flex items-center justify-between text-xs text-muted-foreground">
          <span className={cn(
            'tabular-nums transition-colors duration-300',
            jobWords > 0 && 'font-medium text-teal-600 dark:text-teal-400'
          )}>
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
          className="group inline-flex items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-emerald-600"
          disabled={loading}
        >
          <Wand2 className="size-4 transition-transform duration-300 group-hover:rotate-12" />
          Try with sample data
        </button>

        <div className="flex flex-col items-center gap-2 sm:flex-row">
          <Button
            type="button"
            size="lg"
            onClick={handleAnalyze}
            disabled={loading || !bothFilled}
            className={cn(
              'btn-shimmer gap-2 shadow-lg transition-all duration-300 sm:min-w-[220px]',
              bothFilled
                ? 'bg-gradient-to-r from-emerald-600 to-teal-600 text-white hover:shadow-xl hover:shadow-emerald-600/20 hover:brightness-110'
                : 'bg-emerald-600/50 text-white/70'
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
