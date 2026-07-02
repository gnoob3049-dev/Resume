'use client';

import { Layers } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import type { PresentKeyword } from '@/lib/keywords';

interface Props {
  present: PresentKeyword[];
  totalKeywords: number;
  resumeText: string;
}

interface SectionStat {
  name: string;
  found: number;
  total: number;
  keywords: string[];
}

/**
 * Section Analyzer — breaks down the ATS score by resume section. Shows which
 * sections (Summary, Experience, Skills, etc.) contain the most matched
 * keywords and which sections need attention.
 *
 * This helps users understand WHERE in their resume to add keywords, not just
 * which ones are missing.
 */
export function SectionAnalyzer({ present, totalKeywords, resumeText }: Props) {
  // Group present keywords by their detected section.
  const sectionMap = new Map<string, PresentKeyword[]>();
  const noSection: PresentKeyword[] = [];
  for (const k of present) {
    if (k.section) {
      const arr = sectionMap.get(k.section) || [];
      arr.push(k);
      sectionMap.set(k.section, arr);
    } else {
      noSection.push(k);
    }
  }

  // Build stats sorted by found count (desc).
  const stats: SectionStat[] = [];
  for (const [name, keywords] of sectionMap) {
    stats.push({
      name,
      found: keywords.length,
      total: totalKeywords,
      keywords: keywords.map((k) => k.keyword),
    });
  }
  if (noSection.length > 0) {
    stats.push({
      name: 'Other',
      found: noSection.length,
      total: totalKeywords,
      keywords: noSection.map((k) => k.keyword),
    });
  }
  stats.sort((a, b) => b.found - a.found);

  const maxFound = Math.max(1, ...stats.map((s) => s.found));

  if (stats.length === 0) return null;

  return (
    <Card>
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2 text-base">
            <span className="flex size-7 items-center justify-center rounded-lg bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-400">
              <Layers className="size-4" />
            </span>
            Score by section
          </CardTitle>
          <Badge variant="outline" className="tabular-nums text-xs text-muted-foreground">
            {present.length} found across {stats.length} {stats.length === 1 ? 'section' : 'sections'}
          </Badge>
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {stats.map((s) => {
            const pct = (s.found / maxFound) * 100;
            const coveragePct = Math.round((s.found / s.total) * 100);
            return (
              <div key={s.name}>
                <div className="mb-1 flex items-center justify-between text-sm">
                  <span className="font-medium">{s.name}</span>
                  <span className="tabular-nums text-muted-foreground">
                    {s.found} keywords · {coveragePct}% coverage
                  </span>
                </div>
                <div className="h-3 w-full overflow-hidden rounded-full bg-muted">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-emerald-400 to-teal-500 transition-all duration-700"
                    style={{ width: `${Math.max(3, pct)}%` }}
                  />
                </div>
                <div className="mt-1.5 flex flex-wrap gap-1">
                    {s.keywords.slice(0, 6).map((kw) => (
                      <span
                        key={kw}
                        className="inline-flex items-center rounded-md bg-emerald-50 px-1.5 py-0.5 text-[11px] font-medium text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300"
                      >
                        {kw}
                      </span>
                    ))}
                  </div>
              </div>
            );
          })}
        </div>

        <p className="mt-3 text-xs text-muted-foreground">
          Longer bars = more matched keywords in that section. Add missing
          keywords to the section where they're most relevant.
        </p>
      </CardContent>
    </Card>
  );
}
