'use client';

import { BarChart3, Lock } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import type { PresentKeyword, MissingKeyword } from '@/lib/keywords';

interface Props {
  present: PresentKeyword[];
  missing: MissingKeyword[];
  paid: boolean;
  onUnlock: () => void;
}

/**
 * Keyword frequency chart — horizontal bar chart showing the top keywords from
 * the job description, color-coded by whether they're present (green) or
 * missing (red) in the resume. Free users see only the top entries.
 */
export function KeywordChart({ present, missing, paid, onUnlock }: Props) {
  // Combine present + missing, sorted by frequency, top 12.
  const presentSet = new Set(present.map((k) => k.keyword));
  const all: { keyword: string; frequency: number; found: boolean; matchStrength?: string }[] = [
    ...present.map((k) => ({ keyword: k.keyword, frequency: k.frequency, found: true, matchStrength: k.matchStrength })),
    ...missing.map((k) => ({ keyword: k.keyword, frequency: k.frequency, found: false })),
  ].sort((a, b) => b.frequency - a.frequency);

  const visible = paid ? all.slice(0, 12) : all.slice(0, 6);
  const hiddenCount = all.length - visible.length;
  const maxFreq = Math.max(1, ...all.map((k) => k.frequency));

  return (
    <Card>
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2 text-base">
            <span className="flex size-7 items-center justify-center rounded-lg bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-400">
              <BarChart3 className="size-4" />
            </span>
            Keyword frequency
          </CardTitle>
          <div className="flex items-center gap-3 text-[11px] text-muted-foreground">
            <span className="inline-flex items-center gap-1">
              <span className="size-2.5 rounded-sm bg-emerald-500" /> Found
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="size-2.5 rounded-sm bg-red-400" /> Missing
            </span>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-2">
          {visible.map((k) => {
            const pct = (k.frequency / maxFreq) * 100;
            return (
              <div key={k.keyword} className="group flex items-center gap-3">
                <span className="w-32 shrink-0 truncate text-xs font-medium" title={k.keyword}>
                  {k.keyword}
                </span>
                <div className="relative h-6 flex-1 overflow-hidden rounded-md bg-muted/40">
                  <div
                    className={cn(
                      'h-full rounded-md transition-all duration-700 ease-out',
                      k.found
                        ? k.matchStrength === 'synonym'
                          ? 'bg-gradient-to-r from-teal-400 to-teal-500'
                          : k.matchStrength === 'partial'
                          ? 'bg-gradient-to-r from-amber-400 to-amber-500'
                          : 'bg-gradient-to-r from-emerald-400 to-emerald-500'
                        : 'bg-gradient-to-r from-red-300 to-red-400 dark:from-red-900/60 dark:to-red-800/60'
                    )}
                    style={{ width: `${Math.max(4, pct)}%` }}
                  />
                  <span className="absolute inset-y-0 right-2 flex items-center text-[11px] font-semibold tabular-nums text-foreground/70">
                    {k.frequency}×
                  </span>
                </div>
              </div>
            );
          })}
        </div>

        {!paid && hiddenCount > 0 && (
          <div className="relative mt-3 overflow-hidden rounded-lg">
            <div aria-hidden className="space-y-2 blur-sm">
              {all.slice(6, 10).map((k, i) => (
                <div key={i} className="flex items-center gap-3">
                  <span className="w-32 shrink-0 text-xs text-muted-foreground">••••••••</span>
                  <div className="h-6 flex-1 rounded-md bg-muted" />
                </div>
              ))}
            </div>
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-background/70">
              <Lock className="size-4 text-muted-foreground" />
              <p className="text-xs text-muted-foreground">{hiddenCount} more keywords</p>
              <button
                onClick={onUnlock}
                className="inline-flex items-center gap-1.5 rounded-full bg-emerald-600 px-3 py-1 text-xs font-semibold text-white shadow-sm transition-transform hover:scale-105"
              >
                <Lock className="size-3" /> Unlock
              </button>
            </div>
          </div>
        )}

        <p className="mt-3 text-xs text-muted-foreground">
          Bars show how often each keyword appears in the job description. Longer
          bars = more important to the ATS.
        </p>
      </CardContent>
    </Card>
  );
}
