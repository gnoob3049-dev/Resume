'use client';

import * as React from 'react';
import { cn } from '@/lib/utils';
import { analyze } from '@/lib/keywords';

interface Props {
  resume: string;
  job: string;
}

/**
 * Live Score Preview — shows a real-time mini ATS score that updates as the
 * user types. This gives instant feedback before they commit to a full
 * analysis (which counts against their daily free limit).
 *
 * The analysis is debounced (300ms) and only runs when both inputs have
 * enough text. It runs purely client-side — no server round-trip.
 */
export function LiveScorePreview({ resume, job }: Props) {
  const [score, setScore] = React.useState<number | null>(null);
  const [found, setFound] = React.useState<{ present: number; total: number } | null>(null);

  React.useEffect(() => {
    if (resume.trim().length < 30 || job.trim().length < 30) {
      setScore(null);
      setFound(null);
      return;
    }
    const timer = setTimeout(() => {
      const result = analyze(resume, job);
      setScore(result.score);
      setFound({ present: result.present.length, total: result.totalKeywords });
    }, 300);
    return () => clearTimeout(timer);
  }, [resume, job]);

  if (score === null || !found) return null;

  const tone =
    score < 40
      ? { ring: 'text-red-500', text: 'text-red-600 dark:text-red-400', bg: 'bg-red-50/80 dark:bg-red-950/20', border: 'border-red-200/60 dark:border-red-900/40', label: 'Needs work' }
      : score <= 70
      ? { ring: 'text-amber-500', text: 'text-amber-600 dark:text-amber-400', bg: 'bg-amber-50/80 dark:bg-amber-950/20', border: 'border-amber-200/60 dark:border-amber-900/40', label: 'Getting there' }
      : { ring: 'text-emerald-500', text: 'text-emerald-600 dark:text-emerald-400', bg: 'bg-emerald-50/80 dark:bg-emerald-950/20', border: 'border-emerald-200/60 dark:border-emerald-900/40', label: 'Strong match' };

  return (
    <div
      className={cn(
        'flex items-center gap-3 rounded-xl border px-3.5 py-2.5 text-xs backdrop-blur-sm animate-in fade-in slide-in-from-bottom-1 duration-300',
        tone.bg,
        tone.border
      )}
    >
      {/* Mini ring with glow */}
      <div className="relative size-9 shrink-0">
        <svg className="size-full -rotate-90" viewBox="0 0 36 36">
          <circle
            cx="18"
            cy="18"
            r="15"
            fill="none"
            strokeWidth="3"
            className="stroke-muted/20"
          />
          <circle
            cx="18"
            cy="18"
            r="15"
            fill="none"
            strokeWidth="3"
            strokeLinecap="round"
            strokeDasharray={`${(score / 100) * 94.2} 94.2`}
            className={cn('stroke-current transition-all duration-500', tone.ring)}
            style={{ filter: 'drop-shadow(0 0 3px currentColor)' }}
          />
        </svg>
        <span className={cn('absolute inset-0 flex items-center justify-center text-xs font-bold tabular-nums', tone.text)}>
          {score}
        </span>
      </div>
      <div className="min-w-0">
        <p className={cn('font-semibold', tone.text)}>
          Live preview · {tone.label}
        </p>
        <p className="text-muted-foreground">
          {found.present}/{found.total} keywords found · click Analyze for the full report
        </p>
      </div>
    </div>
  );
}
