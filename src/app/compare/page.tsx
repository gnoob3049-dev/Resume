'use client';

import * as React from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ArrowLeft, Plus, X, Swords, Trophy, Zap, ShieldCheck, Loader2,
} from 'lucide-react';
import { PageShell } from '@/components/page-shell';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';
import { analyze, scoreBand } from '@/lib/keywords';
import { useAtsStore } from '@/lib/store';

interface JobEntry {
  id: string;
  label: string;
  text: string;
}

interface ComparisonResult {
  id: string;
  label: string;
  score: number;
  present: number;
  total: number;
  missing: number;
}

const SAMPLE_RESUME = `Jordan Rivera
Senior Frontend Engineer · San Francisco, CA

EXPERIENCE
Lead Frontend Engineer — Brightwave (2021 - Present)
- Architected a design system in React, TypeScript, and Tailwind.
- Migrated legacy Backbone views to React, cutting bundle size by 38%.
- Introduced Playwright end-to-end tests, reducing regression bugs by 60%.

Frontend Engineer — Nimbus Labs (2018 - 2021)
- Built customer-facing dashboards in React and Redux with real-time WebSocket data.
- Improved LCP from 4.1s to 1.8s via code-splitting and image optimization.

SKILLS
React, TypeScript, JavaScript, HTML, CSS, Tailwind CSS, Redux, Webpack, Vite, Jest, Playwright, REST APIs, GraphQL`;

export default function ComparePage() {
  const router = useRouter();
  const setInputs = useAtsStore((s) => s.setInputs);
  const setResult = useAtsStore((s) => s.setResult);

  const [resume, setResume] = React.useState('');
  const [jobs, setJobs] = React.useState<JobEntry[]>([
    { id: '1', label: 'Job #1', text: '' },
    { id: '2', label: 'Job #2', text: '' },
  ]);
  const [results, setResults] = React.useState<ComparisonResult[] | null>(null);
  const [loading, setLoading] = React.useState(false);

  function addJob() {
    if (jobs.length >= 5) {
      toast.error('Maximum 5 jobs for comparison.');
      return;
    }
    setJobs([...jobs, { id: `${Date.now()}`, label: `Job #${jobs.length + 1}`, text: '' }]);
  }

  function removeJob(id: string) {
    if (jobs.length <= 2) {
      toast.error('Compare at least 2 jobs.');
      return;
    }
    setJobs(jobs.filter((j) => j.id !== id));
  }

  function updateJob(id: string, text: string) {
    setJobs(jobs.map((j) => (j.id === id ? { ...j, text } : j)));
  }

  function loadSampleResume() {
    setResume(SAMPLE_RESUME);
    toast.success('Sample resume loaded.');
  }

  function loadSampleJobs() {
    setJobs([
      {
        id: '1',
        label: 'Frontend Engineer',
        text: `Senior Frontend Engineer
We need someone expert in React, TypeScript, and modern JavaScript. Must know Redux or Zustand. Experience with Cypress and Jest testing. Tailwind CSS and responsive design. GraphQL and REST APIs. Next.js and server-side rendering a plus. Accessibility (WCAG) knowledge required.`,
      },
      {
        id: '2',
        label: 'Full Stack Engineer',
        text: `Full Stack Engineer
Looking for a full stack engineer with Node.js, Express, and PostgreSQL experience. React frontend. Docker and Kubernetes deployment. AWS cloud services. CI/CD pipelines with Jenkins. Python scripting. Redis caching. GraphQL APIs. Microservices architecture.`,
      },
      {
        id: '3',
        label: 'DevOps Engineer',
        text: `DevOps Engineer
DevOps engineer with strong Kubernetes, Docker, and Terraform experience. AWS or GCP cloud. CI/CD with Jenkins or GitHub Actions. Monitoring with Datadog. Linux administration. Bash and Python scripting. Infrastructure as code. Security best practices. Container orchestration.`,
      },
    ]);
    toast.success('3 sample jobs loaded for comparison.');
  }

  function handleCompare() {
    if (resume.trim().length < 30) {
      toast.error('Paste your resume first.');
      return;
    }
    const validJobs = jobs.filter((j) => j.text.trim().length > 30);
    if (validJobs.length < 2) {
      toast.error('Add at least 2 job descriptions (30+ chars each).');
      return;
    }

    setLoading(true);
    setTimeout(() => {
      const cmp: ComparisonResult[] = validJobs.map((j) => {
        const r = analyze(resume, j.text);
        return {
          id: j.id,
          label: j.label,
          score: r.score,
          present: r.present.length,
          total: r.totalKeywords,
          missing: r.missing.length,
        };
      });
      cmp.sort((a, b) => b.score - a.score);
      setResults(cmp);
      setLoading(false);
    }, 100);
  }

  function viewFullReport(jobId: string) {
    const job = jobs.find((j) => j.id === jobId);
    if (!job) return;
    const r = analyze(resume, job.text);
    setInputs(resume, job.text);
    setResult(r);
    router.push('/result');
  }

  const winner = results && results.length > 0 ? results[0] : null;

  return (
    <PageShell>
      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
        {/* Header */}
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="flex size-10 items-center justify-center rounded-xl bg-emerald-600 text-white shadow-sm">
              <Swords className="size-5" />
            </span>
            <div>
              <h1 className="text-xl font-bold tracking-tight">Job comparison</h1>
              <p className="text-sm text-muted-foreground">
                Compare your resume against multiple jobs at once
              </p>
            </div>
          </div>
          <Button asChild variant="ghost" size="sm" className="gap-1.5">
            <Link href="/">
              <ArrowLeft className="size-4" /> Back to analyzer
            </Link>
          </Button>
        </div>

        {/* Resume input */}
        <Card className="mb-6">
          <CardContent className="p-5">
            <div className="mb-3 flex items-center justify-between">
              <Label className="flex items-center gap-2 text-sm font-semibold">
                <ShieldCheck className="size-4 text-emerald-600" />
                Your resume
              </Label>
              <button
                onClick={loadSampleResume}
                className="text-xs text-muted-foreground transition-colors hover:text-emerald-600"
              >
                Load sample resume
              </button>
            </div>
            <Textarea
              value={resume}
              onChange={(e) => setResume(e.target.value)}
              placeholder="Paste your resume text here…"
              className="min-h-[160px] resize-y font-mono text-[13px] leading-relaxed"
              spellCheck={false}
            />
            <p className="mt-2 text-xs text-muted-foreground">
              {resume.trim() ? `${resume.trim().split(/\s+/).length} words` : '0 words'} ·
              stays in your browser
            </p>
          </CardContent>
        </Card>

        {/* Job inputs */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {jobs.map((job, idx) => (
            <Card key={job.id} className="relative">
              <CardContent className="p-4">
                <div className="mb-2 flex items-center justify-between">
                  <Badge
                    className={cn(
                      'gap-1',
                      idx === 0
                        ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300'
                        : idx === 1
                        ? 'bg-teal-100 text-teal-700 dark:bg-teal-950 dark:text-teal-300'
                        : 'bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300'
                    )}
                  >
                    Job #{idx + 1}
                  </Badge>
                  <button
                    onClick={() => removeJob(job.id)}
                    className="text-muted-foreground transition-colors hover:text-red-600"
                    aria-label="Remove job"
                  >
                    <X className="size-4" />
                  </button>
                </div>
                <Textarea
                  value={job.text}
                  onChange={(e) => updateJob(job.id, e.target.value)}
                  placeholder={`Paste job description #${idx + 1}…`}
                  className="min-h-[140px] resize-y font-mono text-[12px] leading-relaxed"
                  spellCheck={false}
                />
                <p className="mt-1.5 text-[11px] text-muted-foreground">
                  {job.text.trim() ? `${job.text.trim().split(/\s+/).length} words` : '0 words'}
                </p>
              </CardContent>
            </Card>
          ))}

          {/* Add job button */}
          {jobs.length < 5 && (
            <button
              onClick={addJob}
              className="flex min-h-[200px] flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-border text-muted-foreground transition-colors hover:border-emerald-400 hover:text-emerald-600"
            >
              <Plus className="size-6" />
              <span className="text-sm font-medium">Add another job</span>
              <span className="text-xs">up to 5</span>
            </button>
          )}
        </div>

        {/* Action bar */}
        <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
          <button
            onClick={loadSampleJobs}
            className="text-xs text-muted-foreground transition-colors hover:text-emerald-600"
          >
            Load 3 sample jobs
          </button>
          <Button
            onClick={handleCompare}
            disabled={loading}
            className="gap-2 bg-emerald-600 text-white shadow-lg hover:bg-emerald-700 hover:shadow-xl hover:shadow-emerald-600/20"
            size="lg"
          >
            {loading ? (
              <>
                <Loader2 className="size-4 animate-spin" />
                Comparing…
              </>
            ) : (
              <>
                <Swords className="size-4" />
                Compare {jobs.length} jobs
              </>
            )}
          </Button>
        </div>

        {/* Results */}
        {results && results.length > 0 && (
          <div className="mt-10">
            {winner && (
              <Card className="mb-6 overflow-hidden border-emerald-300 bg-gradient-to-br from-emerald-50 to-teal-50 dark:border-emerald-900 dark:from-emerald-950/40 dark:to-teal-950/30">
                <CardContent className="flex items-center gap-4 p-6">
                  <span className="flex size-12 items-center justify-center rounded-xl bg-emerald-600 text-white shadow-lg">
                    <Trophy className="size-6" />
                  </span>
                  <div>
                    <p className="text-xs font-medium uppercase tracking-wide text-emerald-700 dark:text-emerald-300">
                      Best match
                    </p>
                    <h3 className="text-lg font-bold">
                      {winner.label} — score {winner.score}/100
                    </h3>
                    <p className="text-sm text-muted-foreground">
                      {winner.present} of {winner.total} keywords found · {winner.missing} missing
                    </p>
                  </div>
                </CardContent>
              </Card>
            )}

            <h2 className="mb-4 text-lg font-bold">All comparisons</h2>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {results.map((r, idx) => {
                const band = scoreBand(r.score);
                const tone =
                  band.tone === 'low'
                    ? 'text-red-600 dark:text-red-400'
                    : band.tone === 'mid'
                    ? 'text-amber-600 dark:text-amber-400'
                    : 'text-emerald-600 dark:text-emerald-400';
                return (
                  <Card
                    key={r.id}
                    className={cn(
                      'relative p-5 transition-all hover:shadow-lg',
                      idx === 0 && 'ring-2 ring-emerald-400/40'
                    )}
                  >
                    {idx === 0 && (
                      <span className="absolute -top-2 left-4">
                        <Badge className="bg-emerald-600 text-white">Best match</Badge>
                      </span>
                    )}
                    <div className="flex items-start justify-between">
                      <div>
                        <p className="text-sm font-semibold">{r.label}</p>
                        <p className="text-xs text-muted-foreground">{band.label}</p>
                      </div>
                      <span className={cn('text-3xl font-bold tabular-nums', tone)}>
                        {r.score}
                      </span>
                    </div>
                    <div className="mt-3 space-y-1.5">
                      <div className="flex justify-between text-xs">
                        <span className="text-muted-foreground">Keywords found</span>
                        <span className="font-medium tabular-nums">{r.present}/{r.total}</span>
                      </div>
                      <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
                        <div
                          className={cn(
                            'h-full rounded-full transition-all duration-700',
                            band.tone === 'low'
                              ? 'bg-red-500'
                              : band.tone === 'mid'
                              ? 'bg-amber-500'
                              : 'bg-emerald-500'
                          )}
                          style={{ width: `${r.score}%` }}
                        />
                      </div>
                      <div className="flex justify-between text-xs">
                        <span className="text-muted-foreground">Missing</span>
                        <span className="font-medium tabular-nums text-red-600 dark:text-red-400">{r.missing}</span>
                      </div>
                    </div>
                    <Button
                      variant="outline"
                      size="sm"
                      className="mt-4 w-full gap-1.5"
                      onClick={() => viewFullReport(r.id)}
                    >
                      <Zap className="size-3.5" />
                      View full report
                    </Button>
                  </Card>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </PageShell>
  );
}
