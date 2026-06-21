'use client';

import { Lightbulb, ArrowRight, Lock } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import type { KeywordSuggestion } from '@/lib/keywords';

interface Props {
  suggestions: KeywordSuggestion[];
  paid: boolean;
  onUnlock: () => void;
}

/**
 * Suggestions panel — for the top missing keywords, show a "where to add it"
 * hint so the user immediately knows what to do next.
 */
export function SuggestionsPanel({ suggestions, paid, onUnlock }: Props) {
  if (suggestions.length === 0) return null;

  return (
    <Card className="overflow-hidden border-amber-200/60 dark:border-amber-900/50">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2 text-base">
            <span className="flex size-7 items-center justify-center rounded-lg bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-400">
              <Lightbulb className="size-4" />
            </span>
            Where to add them
          </CardTitle>
          {!paid && (
            <Badge variant="outline" className="gap-1 text-xs text-muted-foreground">
              <Lock className="size-3" /> Full tips after unlock
            </Badge>
          )}
        </div>
      </CardHeader>
      <CardContent className="pt-0">
        <ul className="space-y-2">
          {suggestions.map((s, i) => (
            <li
              key={s.keyword}
              className={cn(
                'flex items-start gap-3 rounded-xl border p-3 transition-colors',
                'border-amber-100 bg-amber-50/40 hover:bg-amber-50/70',
                'dark:border-amber-900/40 dark:bg-amber-950/20 dark:hover:bg-amber-950/30'
              )}
            >
              <span
                className={cn(
                  'flex size-6 shrink-0 items-center justify-center rounded-full text-xs font-bold',
                  i === 0
                    ? 'bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-300'
                    : 'bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300'
                )}
              >
                {i + 1}
              </span>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-semibold">{s.keyword}</span>
                  <Badge variant="outline" className="tabular-nums text-[11px] text-muted-foreground">
                    {s.frequency}× in job
                  </Badge>
                  <ArrowRight className="size-3 text-muted-foreground" />
                  <Badge
                    className={cn(
                      'text-[11px]',
                      s.suggestedSection === 'Skills'
                        ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300'
                        : s.suggestedSection === 'Certifications'
                        ? 'bg-violet-100 text-violet-700 dark:bg-violet-950 dark:text-violet-300'
                        : 'bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300'
                    )}
                  >
                    {s.suggestedSection}
                  </Badge>
                </div>
                <p className="mt-0.5 text-xs text-muted-foreground">
                  {paid ? s.reason : 'Unlock to see placement tips for this keyword.'}
                </p>
              </div>
            </li>
          ))}
        </ul>
      </CardContent>
    </Card>
  );
}
