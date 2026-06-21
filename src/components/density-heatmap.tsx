'use client';

import { Lock } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import type { PresentKeyword } from '@/lib/keywords';

interface Props {
  resumeText: string;
  present: PresentKeyword[];
  paid: boolean;
  onUnlock: () => void;
}

/**
 * Keyword Density Heatmap — splits the resume into line-grouped cells and
 * colors each by how many matched (present) keywords it contains. Reveals
 * where in the resume keyword coverage clusters (and where it's thin).
 */
export function DensityHeatmap({ resumeText, present, paid, onUnlock }: Props) {
  const cells = buildCells(resumeText, present);
  const maxHits = Math.max(1, ...cells.map((c) => c.hits));

  return (
    <Card>
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-base">Keyword density heatmap</CardTitle>
          <div className="flex items-center gap-2 text-[11px] text-muted-foreground">
            <span>low</span>
            <div className="flex h-2.5 w-24 overflow-hidden rounded-full">
              {[0.15, 0.35, 0.6, 0.85, 1].map((o) => (
                <div
                  key={o}
                  className="flex-1"
                  style={{ backgroundColor: `rgba(16,185,129,${o})` }}
                />
              ))}
            </div>
            <span>high</span>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        {!paid ? (
          <div className="relative overflow-hidden rounded-xl">
            <div aria-hidden className="grid grid-cols-2 gap-2 blur-sm sm:grid-cols-4">
              {Array.from({ length: 12 }).map((_, i) => (
                <div
                  key={i}
                  className="h-16 rounded-lg"
                  style={{
                    backgroundColor: `rgba(16,185,129,${0.1 + ((i * 7) % 9) / 20})`,
                  }}
                />
              ))}
            </div>
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-background/70">
              <Lock className="size-5 text-muted-foreground" />
              <p className="text-sm text-muted-foreground">Unlock to see your heatmap</p>
              <button
                onClick={onUnlock}
                className="inline-flex items-center gap-1.5 rounded-full bg-emerald-600 px-4 py-1.5 text-xs font-semibold text-white shadow-sm transition-transform hover:scale-105"
              >
                <Lock className="size-3" /> Unlock for $1
              </button>
            </div>
          </div>
        ) : cells.length === 0 ? (
          <div className="rounded-lg border border-dashed p-6 text-center text-sm text-muted-foreground">
            Add more resume text to visualize keyword density.
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {cells.map((c, i) => {
              const intensity = c.hits / maxHits;
              return (
                <div
                  key={i}
                  className={cn(
                    'group relative min-h-[68px] rounded-lg border border-emerald-100/60 p-2 dark:border-emerald-900/40',
                    c.hits === 0 && 'border-dashed border-border bg-muted/20'
                  )}
                  style={{
                    backgroundColor:
                      c.hits > 0
                        ? `rgba(16,185,129,${0.12 + intensity * 0.6})`
                        : undefined,
                  }}
                  title={c.hits > 0 ? `${c.hits} keyword${c.hits > 1 ? 's' : ''} here` : 'No keywords here'}
                >
                  <div className="absolute right-1.5 top-1.5 text-[10px] font-bold tabular-nums text-emerald-800/80 dark:text-emerald-100/80">
                    {c.hits > 0 ? c.hits : ''}
                  </div>
                  <p className="line-clamp-3 text-[10px] leading-tight text-emerald-950/70 dark:text-emerald-50/70">
                    {c.preview}
                  </p>
                </div>
              );
            })}
          </div>
        )}
        {paid && (
          <p className="mt-3 text-xs text-muted-foreground">
            Each tile is a section of your resume. Darker green = more matched
            keywords clustered there. Thin areas may need more role-relevant
            detail.
          </p>
        )}
      </CardContent>
    </Card>
  );
}

interface Cell {
  preview: string;
  hits: number;
}

function buildCells(resumeText: string, present: PresentKeyword[]): Cell[] {
  // Group non-empty lines into chunks of up to 2 lines for a readable grid.
  const lines = resumeText.split('\n').map((l) => l.trim()).filter(Boolean);
  if (lines.length === 0) return [];

  const chunkSize = lines.length > 30 ? 2 : 1;
  const chunks: string[] = [];
  for (let i = 0; i < lines.length; i += chunkSize) {
    chunks.push(lines.slice(i, i + chunkSize).join(' '));
  }

  return chunks.map((chunk) => {
    const lower = chunk.toLowerCase();
    let hits = 0;
    for (const k of present) {
      if (lower.includes(k.keyword.toLowerCase())) hits++;
    }
    return { preview: truncate(chunk, 90), hits };
  });
}

function truncate(s: string, n: number): string {
  return s.length > n ? s.slice(0, n - 1) + '…' : s;
}
