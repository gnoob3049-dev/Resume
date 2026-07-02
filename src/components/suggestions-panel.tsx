'use client';

import { Lightbulb, ArrowRight } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import type { KeywordSuggestion } from '@/lib/keywords';

interface Props {
  suggestions: KeywordSuggestion[];
}

/**
 * Suggestions panel — for the top missing keywords, show a "where to add it"
 * hint so the user immediately knows what to do next.
 */
export function SuggestionsPanel({ suggestions }: Props) {
  if (suggestions.length === 0) return null;

  return (
    <Card className="relative overflow-hidden border-amber-200/40 dark:border-amber-900/40">
      {/* Gradient top accent */}
      <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-amber-400/0 via-amber-500/50 to-amber-400/0" />
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2 text-base">
            <span className="flex size-7 items-center justify-center rounded-lg bg-gradient-to-br from-amber-100 to-amber-50 text-amber-700 dark:from-amber-950 dark:to-amber-900 dark:text-amber-400">
              <Lightbulb className="size-4" />
            </span>
            Where to add them
          </CardTitle>
        </div>
      </CardHeader>
      <CardContent className="pt-0">
        <ul className="space-y-2">
          {suggestions.map((s, i) => (
            <li
              key={s.keyword}
              className={cn(
                'flex items-start gap-3 rounded-xl border p-3 transition-all duration-200',
                'border-amber-100/80 bg-amber-50/30 hover:bg-amber-50/60 hover:shadow-sm',
                'dark:border-amber-900/30 dark:bg-amber-950/15 dark:hover:bg-amber-950/25'
              )}
            >
              <span
                className={cn(
                  'flex size-6 shrink-0 items-center justify-center rounded-full text-xs font-bold shadow-sm',
                  i === 0
                    ? 'bg-gradient-to-br from-red-500 to-rose-500 text-white'
                    : 'bg-gradient-to-br from-amber-400 to-amber-500 text-white'
                )}
              >
                {i + 1}
              </span>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-semibold">{s.keyword}</span>
                  <Badge variant="outline" className="rounded-full tabular-nums text-[11px] text-muted-foreground">
                    {s.frequency}× in job
                  </Badge>
                  <ArrowRight className="size-3 text-muted-foreground" />
                  <Badge
                    className={cn(
                      'rounded-full text-[11px]',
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
                  {s.reason}
                </p>
              </div>
            </li>
          ))}
        </ul>
      </CardContent>
    </Card>
  );
}
