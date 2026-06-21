'use client';

import { Check, X, MapPin, Hash, Lock, AlertTriangle, Shuffle } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { KeywordTooltip } from '@/components/keyword-tooltip';
import { cn } from '@/lib/utils';
import { FREE_VISIBLE_MISSING } from '@/lib/tiers';
import type { PresentKeyword, MissingKeyword } from '@/lib/keywords';

interface Props {
  present: PresentKeyword[];
  missing: MissingKeyword[];
  paid: boolean;
  onUnlock: () => void;
}

export function KeywordPanels({ present, missing, paid, onUnlock }: Props) {
  const visibleMissing = missing.slice(0, FREE_VISIBLE_MISSING);
  const hiddenMissing = missing.slice(FREE_VISIBLE_MISSING);

  return (
    <div className="grid gap-5 lg:grid-cols-2">
      {/* PRESENT */}
      <Card className="overflow-hidden border-emerald-200/60 dark:border-emerald-900/50">
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2 text-base">
              <span className="flex size-7 items-center justify-center rounded-lg bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-400">
                <Check className="size-4" />
              </span>
              Present keywords
            </CardTitle>
            <Badge variant="secondary" className="tabular-nums">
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
                  className="group flex items-center gap-2 rounded-lg border border-transparent px-2.5 py-2 transition-colors hover:border-border hover:bg-muted/40"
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
                  {paid && (
                    <Badge variant="outline" className="gap-1 tabular-nums text-muted-foreground">
                      <Hash className="size-3" />
                      {k.frequency}×
                    </Badge>
                  )}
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
      <Card className="overflow-hidden border-red-200/60 dark:border-red-900/50">
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2 text-base">
              <span className="flex size-7 items-center justify-center rounded-lg bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-400">
                <X className="size-4" />
              </span>
              Missing keywords
            </CardTitle>
            <Badge variant="secondary" className="tabular-nums">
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
                    className="flex items-center gap-2 rounded-lg border border-transparent px-2.5 py-2 transition-colors hover:border-border hover:bg-muted/40"
                  >
                    <X className="size-4 shrink-0 text-red-600 dark:text-red-400" />
                    <span className="flex-1 text-sm font-medium">
                      <KeywordTooltip keyword={k.keyword}>{k.keyword}</KeywordTooltip>
                    </span>
                    {paid ? (
                      <Badge variant="outline" className="gap-1 tabular-nums text-muted-foreground">
                        <Hash className="size-3" />
                        {k.frequency}×
                      </Badge>
                    ) : i === 0 ? (
                      <Badge variant="outline" className="gap-1 tabular-nums text-red-600 dark:text-red-400">
                        <Hash className="size-3" />
                        {k.frequency}×
                      </Badge>
                    ) : (
                      <Badge variant="ghost" className="gap-1 text-xs text-muted-foreground">
                        <Lock className="size-3" /> frequency
                      </Badge>
                    )}
                  </li>
                ))}
              </ul>

              {/* Blurred (locked) */}
              {!paid && hiddenMissing.length > 0 && (
                <div className="relative mt-3">
                  <div
                    aria-hidden
                    className="space-y-1.5 select-none blur-sm"
                  >
                    {hiddenMissing.slice(0, 8).map((k, i) => (
                      <div
                        key={i}
                        className="flex items-center gap-2 rounded-lg border border-transparent px-2.5 py-2"
                      >
                        <X className="size-4 text-red-600/60" />
                        <span className="flex-1 text-sm font-medium text-muted-foreground">
                          {k.keyword}
                        </span>
                      </div>
                    ))}
                  </div>
                  <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 rounded-lg bg-gradient-to-t from-background via-background/80 to-transparent">
                    <Lock className="size-5 text-muted-foreground" />
                    <p className="px-6 text-center text-xs text-muted-foreground">
                      {hiddenMissing.length} more keywords hidden
                    </p>
                    <UnlockMiniButton onClick={onUnlock} />
                  </div>
                </div>
              )}

              {/* Paid: show all */}
              {paid && hiddenMissing.length > 0 && (
                <ul className="space-y-1.5">
                  {hiddenMissing.map((k) => (
                    <li
                      key={k.keyword}
                      className="flex items-center gap-2 rounded-lg border border-transparent px-2.5 py-2 transition-colors hover:border-border hover:bg-muted/40"
                    >
                      <X className="size-4 shrink-0 text-red-600 dark:text-red-400" />
                      <span className="flex-1 text-sm font-medium">
                        <KeywordTooltip keyword={k.keyword}>{k.keyword}</KeywordTooltip>
                      </span>
                      <Badge variant="outline" className="gap-1 tabular-nums text-muted-foreground">
                        <Hash className="size-3" />
                        {k.frequency}×
                      </Badge>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

function UnlockMiniButton({ onClick }: { onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full bg-emerald-600 px-4 py-1.5',
        'text-xs font-semibold text-white shadow-sm transition-transform hover:scale-105'
      )}
    >
      <Lock className="size-3" /> Unlock for $1
    </button>
  );
}

function EmptyHint({ text, tone = 'neutral' }: { text: string; tone?: 'neutral' | 'good' }) {
  return (
    <div
      className={cn(
        'rounded-lg border border-dashed p-6 text-center text-sm',
        tone === 'good'
          ? 'border-emerald-200 bg-emerald-50/50 text-emerald-700 dark:border-emerald-900 dark:bg-emerald-950/30 dark:text-emerald-300'
          : 'border-border bg-muted/30 text-muted-foreground'
      )}
    >
      {text}
    </div>
  );
}
