'use client';

import * as React from 'react';
import { scoreBand } from '@/lib/keywords';
import { cn } from '@/lib/utils';

interface Props {
  score: number;
  totalKeywords: number;
  presentCount: number;
  missingCount: number;
}

const TONE = {
  low: {
    ring: 'text-red-500',
    ringGlow: 'drop-shadow-[0_0_12px_rgba(239,68,68,0.3)]',
    text: 'text-red-600 dark:text-red-400',
    badge: 'bg-red-100 text-red-700 border-red-200 dark:bg-red-950/60 dark:text-red-300 dark:border-red-900',
    bar: 'bg-gradient-to-r from-red-400 to-red-500',
    barBg: 'bg-red-100 dark:bg-red-950/40',
    glow: 'shadow-red-500/20',
  },
  mid: {
    ring: 'text-amber-500',
    ringGlow: 'drop-shadow-[0_0_12px_rgba(245,158,11,0.3)]',
    text: 'text-amber-600 dark:text-amber-400',
    badge: 'bg-amber-100 text-amber-700 border-amber-200 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-900',
    bar: 'bg-gradient-to-r from-amber-400 to-amber-500',
    barBg: 'bg-amber-100 dark:bg-amber-950/40',
    glow: 'shadow-amber-500/20',
  },
  high: {
    ring: 'text-emerald-500',
    ringGlow: 'drop-shadow-[0_0_12px_rgba(16,185,129,0.3)]',
    text: 'text-emerald-600 dark:text-emerald-400',
    badge: 'bg-emerald-100 text-emerald-700 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-900',
    bar: 'bg-gradient-to-r from-emerald-400 to-emerald-500',
    barBg: 'bg-emerald-100 dark:bg-emerald-950/40',
    glow: 'shadow-emerald-500/20',
  },
} as const;

export function ScoreDisplay({ score, totalKeywords, presentCount, missingCount }: Props) {
  const { label, tone } = scoreBand(score);
  const t = TONE[tone];

  // Circular ring math
  const radius = 70;
  const circ = 2 * Math.PI * radius;
  const offset = circ - (score / 100) * circ;

  return (
    <div className="flex flex-col items-center gap-6 sm:flex-row sm:gap-10">
      {/* Score ring with glow effect */}
      <div
        className={cn('relative size-44 shrink-0', t.ringGlow)}
        role="img"
        aria-label={`ATS score: ${score} out of 100. ${label}.`}
      >
        <svg className="size-full -rotate-90" viewBox="0 0 160 160" aria-hidden="true">
          {/* Background ring */}
          <circle
            cx="80"
            cy="80"
            r={radius}
            fill="none"
            strokeWidth="14"
            className="stroke-muted/30"
          />
          {/* Animated score ring */}
          <circle
            cx="80"
            cy="80"
            r={radius}
            fill="none"
            strokeWidth="14"
            strokeLinecap="round"
            strokeDasharray={circ}
            strokeDashoffset={offset}
            className={cn(
              'stroke-current transition-all duration-1000 ease-out',
              t.ring
            )}
            style={{
              filter: `drop-shadow(0 0 6px currentColor)`,
            }}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className={cn('text-5xl font-bold tracking-tight tabular-nums animate-in zoom-in-50 duration-700', t.text)}>
            {score}
          </span>
          <span className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
            ATS Score
          </span>
        </div>
      </div>

      <div className="flex-1 space-y-4">
        {/* Label + badge */}
        <div className="flex flex-wrap items-center gap-2">
          <span
            className={cn(
              'inline-flex items-center rounded-full border px-3 py-1 text-sm font-semibold',
              t.badge
            )}
          >
            {label}
          </span>
          <span className="text-sm text-muted-foreground">
            out of 100 · weighted by keyword frequency
          </span>
        </div>

        {/* Stats grid */}
        <div className="grid grid-cols-3 gap-3">
          <Stat label="Keywords" value={totalKeywords} icon="📊" />
          <Stat label="Present" value={presentCount} tone="text-emerald-600 dark:text-emerald-400" icon="✓" />
          <Stat label="Missing" value={missingCount} tone="text-red-600 dark:text-red-400" icon="✗" />
        </div>

        {/* Progress bar */}
        <div className="space-y-1.5">
          <div className="flex justify-between text-xs text-muted-foreground">
            <span>Keyword coverage</span>
            <span className="tabular-nums font-medium">{score}%</span>
          </div>
          <div className={cn('h-2.5 w-full overflow-hidden rounded-full', t.barBg)}>
            <div
              className={cn('h-full rounded-full transition-all duration-1000 ease-out', t.bar)}
              style={{ width: `${score}%` }}
            />
          </div>
        </div>

        {/* Quick interpretation */}
        <p className="text-xs text-muted-foreground">
          {tone === 'low' && '🔴 Your resume is missing most of the key terms the ATS scans for.'}
          {tone === 'mid' && '🟡 You\'re on the right track — adding a few missing keywords could significantly boost your score.'}
          {tone === 'high' && '🟢 Great coverage! Fine-tune phrasing and quantified impact to stand out further.'}
        </p>
      </div>
    </div>
  );
}

function Stat({
  label,
  value,
  tone,
  icon,
}: {
  label: string;
  value: number;
  tone?: string;
  icon?: string;
}) {
  return (
    <div className="rounded-xl border bg-muted/30 p-3 text-center transition-colors hover:bg-muted/50">
      <div className={cn('text-2xl font-bold tabular-nums', tone)}>{value}</div>
      <div className="text-[11px] uppercase tracking-wide text-muted-foreground">
        {label}
      </div>
    </div>
  );
}
