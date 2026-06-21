'use client';

import * as React from 'react';
import { Highlighter, Lock, ChevronDown, ChevronUp } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import type { PresentKeyword, MissingKeyword } from '@/lib/keywords';

interface Props {
  jobText: string;
  present: PresentKeyword[];
  missing: MissingKeyword[];
  paid: boolean;
  onUnlock: () => void;
}

interface Highlight {
  start: number;
  end: number;
  keyword: string;
  status: 'present' | 'missing';
  matchStrength?: string;
}

/**
 * Job Description Highlighter — renders the job description with detected
 * keywords highlighted in context. Present keywords are green, missing are red.
 * This helps users see exactly where keywords appear in the job posting.
 */
export function JobHighlighter({ jobText, present, missing, paid, onUnlock }: Props) {
  const [expanded, setExpanded] = React.useState(false);

  // Build a sorted list of highlight spans by scanning the job text.
  const highlights = React.useMemo<Highlight[]>(() => {
    const result: Highlight[] = [];
    const textLower = jobText.toLowerCase();

    // Present keywords (all visible)
    for (const k of present) {
      const needle = k.keyword.toLowerCase();
      let idx = textLower.indexOf(needle);
      while (idx >= 0) {
        result.push({
          start: idx,
          end: idx + needle.length,
          keyword: k.keyword,
          status: 'present',
          matchStrength: k.matchStrength,
        });
        idx = textLower.indexOf(needle, idx + 1);
      }
    }

    // Missing keywords — free users see only the top 5
    const visibleMissing = paid ? missing : missing.slice(0, 5);
    for (const k of visibleMissing) {
      const needle = k.keyword.toLowerCase();
      let idx = textLower.indexOf(needle);
      while (idx >= 0) {
        result.push({
          start: idx,
          end: idx + needle.length,
          keyword: k.keyword,
          status: 'missing',
        });
        idx = textLower.indexOf(needle, idx + 1);
      }
    }

    // Sort by start position; resolve overlaps by keeping the longest span.
    result.sort((a, b) => a.start - b.start || b.end - b.start - (a.end - a.start));
    // Remove overlaps: drop any span that starts inside the previous one.
    const filtered: Highlight[] = [];
    let lastEnd = -1;
    for (const h of result) {
      if (h.start >= lastEnd) {
        filtered.push(h);
        lastEnd = h.end;
      }
    }
    return filtered;
  }, [jobText, present, missing, paid]);

  // Render the text with highlights interleaved.
  const renderedSegments = React.useMemo(() => {
    const segments: { text: string; highlight?: Highlight }[] = [];
    let cursor = 0;
    for (const h of highlights) {
      if (h.start > cursor) {
        segments.push({ text: jobText.slice(cursor, h.start) });
      }
      segments.push({ text: jobText.slice(h.start, h.end), highlight: h });
      cursor = h.end;
    }
    if (cursor < jobText.length) {
      segments.push({ text: jobText.slice(cursor) });
    }
    return segments;
  }, [jobText, highlights]);

  // Truncate for collapsed view (first ~600 chars).
  const shouldTruncate = jobText.length > 600 && !expanded;
  const visibleSegments = shouldTruncate
    ? renderedSegments.filter((s) => {
        // Keep segments that fall within the first 600 chars.
        return true; // We'll truncate via CSS max-height instead.
      })
    : renderedSegments;

  const presentCount = present.length;
  const missingVisibleCount = paid ? missing.length : Math.min(5, missing.length);

  return (
    <Card>
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2 text-base">
            <span className="flex size-7 items-center justify-center rounded-lg bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-400">
              <Highlighter className="size-4" />
            </span>
            Job description — keywords in context
          </CardTitle>
          <div className="flex items-center gap-3 text-[11px] text-muted-foreground">
            <span className="inline-flex items-center gap-1">
              <span className="rounded bg-emerald-100 px-1.5 py-0.5 font-medium text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300">
                found
              </span>
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="rounded bg-red-100 px-1.5 py-0.5 font-medium text-red-700 dark:bg-red-950 dark:text-red-300">
                missing
              </span>
            </span>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div
          className={cn(
            'relative overflow-hidden rounded-lg border bg-muted/20 p-4',
            shouldTruncate && 'max-h-[280px]'
          )}
        >
          <p className="whitespace-pre-wrap text-[13px] leading-relaxed">
            {visibleSegments.map((seg, i) => {
              if (!seg.highlight) return <span key={i}>{seg.text}</span>;
              const h = seg.highlight;
              if (h.status === 'present') {
                const isSynonym = h.matchStrength === 'synonym';
                const isPartial = h.matchStrength === 'partial';
                return (
                  <mark
                    key={i}
                    title={`${h.keyword} — ${h.matchStrength} match in your resume`}
                    className={cn(
                      'rounded px-0.5 py-0.5 font-medium',
                      isSynonym
                        ? 'bg-teal-100 text-teal-800 dark:bg-teal-950/60 dark:text-teal-200'
                        : isPartial
                        ? 'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-200'
                        : 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-200'
                    )}
                  >
                    {seg.text}
                  </mark>
                );
              }
              return (
                <mark
                  key={i}
                  title={`${h.keyword} — missing from your resume`}
                  className="rounded bg-red-100 px-0.5 py-0.5 font-medium text-red-800 dark:bg-red-950/60 dark:text-red-200"
                >
                  {seg.text}
                </mark>
              );
            })}
          </p>
          {shouldTruncate && (
            <div className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-background to-transparent" />
          )}
        </div>

        {/* Summary + expand toggle */}
        <div className="mt-3 flex items-center justify-between">
          <p className="text-xs text-muted-foreground">
            <span className="font-medium text-emerald-600 dark:text-emerald-400">{presentCount} found</span>
            {' · '}
            <span className="font-medium text-red-600 dark:text-red-400">{missingVisibleCount} missing</span>
            {!paid && missing.length > 5 && ` · ${missing.length - 5} hidden`}
            {' '}highlighted above
          </p>
          {jobText.length > 600 && (
            <Button
              variant="ghost"
              size="sm"
              className="h-7 gap-1 text-xs"
              onClick={() => setExpanded((v) => !v)}
            >
              {expanded ? (
                <>Show less <ChevronUp className="size-3" /></>
              ) : (
                <>Show full <ChevronDown className="size-3" /></>
              )}
            </Button>
          )}
        </div>

        {/* Unlock CTA for hidden missing keywords */}
        {!paid && missing.length > 5 && (
          <div className="mt-3 flex items-center justify-between rounded-lg border border-emerald-200/60 bg-emerald-50/40 p-3 dark:border-emerald-900/50 dark:bg-emerald-950/20">
            <p className="text-xs text-muted-foreground">
              {missing.length - 5} more missing keywords are hidden in this view.
            </p>
            <button
              onClick={onUnlock}
              className="inline-flex items-center gap-1.5 rounded-full bg-emerald-600 px-3 py-1 text-xs font-semibold text-white shadow-sm transition-transform hover:scale-105"
            >
              <Lock className="size-3" /> Unlock
            </button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
