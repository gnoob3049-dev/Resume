'use client';

import { Check, X, MapPin, Hash, AlertTriangle, Shuffle } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { KeywordTooltip } from '@/components/keyword-tooltip';
import { cn } from '@/lib/utils';

import type { PresentKeyword, MissingKeyword } from '@/lib/keywords';

interface Props {
  present: PresentKeyword[];
  missing: MissingKeyword[];
}

export function KeywordPanels({ present, missing }: Props) {
  const visibleMissing = missing;
  const hiddenMissing: MissingKeyword[] = [];

  return (
    <div className="grid gap-5 lg:grid-cols-2">
      {/* PRESENT */}
      <Card className="relative overflow-hidden border-emerald-200/40 dark:border-emerald-900/40">
        {/* Gradient top accent */}
        <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-emerald-400/0 via-emerald-500/50 to-emerald-400/0" />
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2 text-base">
              <span className="flex size-7 items-center justify-center rounded-lg bg-gradient-to-br from-emerald-100 to-emerald-50 text-emerald-700 dark:from-emerald-950 dark:to-emerald-900 dark:text-emerald-400">
                <Check className="size-4" />
              </span>
              Present keywords
            </CardTitle>
            <Badge variant="secondary" className="tabular-nums rounded-full">
              {present.length}
            </Badge>
          </div>
        </CardHeader>
        <CardContent className="pt-0">
          {present.length === 0 ? (
            <EmptyHint text="None of the job's keywords appear in your resume yet." />
          ) : (
            <ul className="max-h-[420px] space-y-1.5 overflow-y-auto pr-1 [scrollbar-width:thin]">
              {present.map((k) => (
                <li
                  key={k.keyword}
                  className="group flex items-center gap-2 rounded-lg border border-transparent px-2.5 py-2 transition-all duration-200 hover:border-emerald-200/50 hover:bg-emerald-50/30 dark:hover:border-emerald-900/40 dark:hover:bg-emerald-950/20"
                >
                  {k.matchStrength === 'exact' ? (
                    <Check className="size-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                  ) : k.matchStrength === 'synonym' ? (
                    <Shuffle className="size-4 shrink-0 text-teal-500 dark:text-teal-400" />
                  ) : (
                    <AlertTriangle className="size-4 shrink-0 text-amber-500 dark:text-amber-400" />
                  )}
                  <span className="flex-1 text-sm font-medium">
                    <KeywordTooltip keyword={k.keyword}>
                      {k.keyword}
                    </KeywordTooltip>
                    {k.matchStrength === 'synonym' && (
                      <span className="ml-1.5 text-[11px] font-normal text-teal-600 dark:text-teal-400">
                        (synonym)
                      </span>
                    )}
                    {k.matchStrength === 'partial' && (
                      <span className="ml-1.5 text-[11px] font-normal text-amber-600 dark:text-amber-400">
                        (partial match)
                      </span>
                    )}
                  </span>
                  <Badge variant="outline" className="gap-1 rounded-full tabular-nums text-muted-foreground">
                      <Hash className="size-3" />
                      {k.frequency}×
                    </Badge>
                  <Badge variant="ghost" className="gap-1 text-xs text-muted-foreground">
                    <MapPin className="size-3" />
                    {k.location}
                  </Badge>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>

      {/* MISSING */}
      <Card className="relative overflow-hidden border-red-200/40 dark:border-red-900/40">
        {/* Gradient top accent */}
        <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-red-400/0 via-red-500/50 to-red-400/0" />
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2 text-base">
              <span className="flex size-7 items-center justify-center rounded-lg bg-gradient-to-br from-red-100 to-red-50 text-red-700 dark:from-red-950 dark:to-red-900 dark:text-red-400">
                <X className="size-4" />
              </span>
              Missing keywords
            </CardTitle>
            <Badge variant="secondary" className="tabular-nums rounded-full">
              {missing.length}
            </Badge>
          </div>
        </CardHeader>
        <CardContent className="pt-0">
          {missing.length === 0 ? (
            <EmptyHint text="Amazing — your resume covers every keyword we detected. Nice work!" tone="good" />
          ) : (
            <div className="space-y-1.5">
              {/* Visible (free) */}
              <ul className="space-y-1.5">
                {visibleMissing.map((k, i) => (
                  <li
                    key={k.keyword}
                    className="flex items-center gap-2 rounded-lg border border-transparent px-2.5 py-2 transition-all duration-200 hover:border-red-200/50 hover:bg-red-50/30 dark:hover:border-red-900/40 dark:hover:bg-red-950/20"
                  >
                    <X className="size-4 shrink-0 text-red-600 dark:text-red-400" />
                    <span className="flex-1 text-sm font-medium">
                      <KeywordTooltip keyword={k.keyword}>{k.keyword}</KeywordTooltip>
                    </span>
                    <Badge variant="outline" className="gap-1 rounded-full tabular-nums text-muted-foreground">
                        <Hash className="size-3" />
                        {k.frequency}×
                      </Badge>
                  </li>
                ))}
              </ul>

            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}



function EmptyHint({ text, tone = 'neutral' }: { text: string; tone?: 'neutral' | 'good' }) {
  return (
    <div
      className={cn(
        'rounded-lg border border-dashed p-6 text-center text-sm',
        tone === 'good'
          ? 'border-emerald-200 bg-emerald-50/50 text-emerald-700 dark:border-emerald-900 dark:bg-emerald-950/30 dark:text-emerald-300'
          : 'border-border bg-muted/20 text-muted-foreground'
      )}
    >
      {text}
    </div>
  );
}
