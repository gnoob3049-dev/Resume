'use client';

import * as React from 'react';
import { TrendingUp, TrendingDown, Minus, Trash2, History } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import { useScoreHistory, type ScoreHistoryEntry } from '@/hooks/use-score-history';

interface Props {
  currentScore: number;
}

/**
 * Score History — shows the user's recent analyses as a trend line + list.
 * Data is stored entirely client-side in localStorage. This helps users track
 * whether their resume improvements are actually increasing their ATS score.
 */
export function ScoreHistory({ currentScore }: Props) {
  const { history, clear } = useScoreHistory();

  if (history.length === 0) return null;

  // Build the trend sparkline points.
  const scores = history.map((h) => h.score).reverse(); // oldest → newest
  const maxScore = 100;
  const minScore = 0;
  const width = 100;
  const height = 36;
  const points = scores
    .map((s, i) => {
      const x = (i / Math.max(1, scores.length - 1)) * width;
      const y = height - ((s - minScore) / (maxScore - minScore)) * height;
      return `${x},${y}`;
    })
    .join(' ');

  // Trend direction (compare first half avg vs second half avg).
  const half = Math.floor(scores.length / 2);
  const firstHalfAvg = half > 0 ? scores.slice(0, half).reduce((a, b) => a + b, 0) / half : scores[0];
  const secondHalfAvg = half > 0 ? scores.slice(half).reduce((a, b) => a + b, 0) / (scores.length - half) : scores[0];
  const trend: 'up' | 'down' | 'flat' =
    secondHalfAvg > firstHalfAvg + 3 ? 'up' : secondHalfAvg < firstHalfAvg - 3 ? 'down' : 'flat';

  const TrendIcon = trend === 'up' ? TrendingUp : trend === 'down' ? TrendingDown : Minus;
  const trendColor =
    trend === 'up'
      ? 'text-emerald-600 dark:text-emerald-400'
      : trend === 'down'
      ? 'text-red-600 dark:text-red-400'
      : 'text-muted-foreground';

  return (
    <Card>
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2 text-base">
            <span className="flex size-7 items-center justify-center rounded-lg bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-400">
              <History className="size-4" />
            </span>
            Your score history
          </CardTitle>
          <div className="flex items-center gap-2">
            <span className={cn('inline-flex items-center gap-1 text-xs font-medium', trendColor)}>
              <TrendIcon className="size-3.5" />
              {trend === 'up' ? 'Improving' : trend === 'down' ? 'Declining' : 'Steady'}
            </span>
            <Button
              variant="ghost"
              size="icon"
              className="size-7 text-muted-foreground hover:text-red-600"
              onClick={clear}
              title="Clear history"
            >
              <Trash2 className="size-3.5" />
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        {history.length === 1 ? (
          <p className="py-4 text-center text-sm text-muted-foreground">
            This is your first analysis. Run more to see your score trend over time.
          </p>
        ) : (
          <>
            {/* Sparkline */}
            <div className="mb-4 rounded-lg border bg-muted/20 p-3">
              <svg viewBox={`0 0 ${width} ${height}`} className="h-12 w-full" preserveAspectRatio="none">
                <defs>
                  <linearGradient id="scoreGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="rgb(16 185 129)" stopOpacity="0.3" />
                    <stop offset="100%" stopColor="rgb(16 185 129)" stopOpacity="0" />
                  </linearGradient>
                </defs>
                {/* Area fill */}
                {scores.length > 1 && (
                  <polygon
                    points={`0,${height} ${points} ${width},${height}`}
                    fill="url(#scoreGradient)"
                  />
                )}
                {/* Line */}
                <polyline
                  points={points}
                  fill="none"
                  stroke="rgb(16 185 129)"
                  strokeWidth="1.5"
                  strokeLinejoin="round"
                  strokeLinecap="round"
                  vectorEffect="non-scaling-stroke"
                />
                {/* Dots */}
                {scores.map((s, i) => {
                  const x = (i / Math.max(1, scores.length - 1)) * width;
                  const y = height - ((s - minScore) / (maxScore - minScore)) * height;
                  return (
                    <circle
                      key={i}
                      cx={x}
                      cy={y}
                      r="1.5"
                      fill="rgb(16 185 129)"
                      vectorEffect="non-scaling-stroke"
                    />
                  );
                })}
              </svg>
            </div>

            {/* History list */}
            <ul className="space-y-1.5 max-h-48 overflow-y-auto pr-1 [scrollbar-width:thin]">
              {history.map((entry, i) => (
                <HistoryRow key={entry.id} entry={entry} isLatest={i === 0} />
              ))}
            </ul>
          </>
        )}
      </CardContent>
    </Card>
  );
}

function HistoryRow({ entry, isLatest }: { entry: ScoreHistoryEntry; isLatest: boolean }) {
  const tone =
    entry.score < 40
      ? 'text-red-600 dark:text-red-400'
      : entry.score <= 70
      ? 'text-amber-600 dark:text-amber-400'
      : 'text-emerald-600 dark:text-emerald-400';

  const timeAgo = formatTimeAgo(entry.timestamp);

  return (
    <li className="flex items-center gap-3 rounded-lg border border-transparent px-2.5 py-1.5 transition-colors hover:border-border hover:bg-muted/40">
      <span className={cn('w-10 text-right text-sm font-bold tabular-nums', tone)}>
        {entry.score}
      </span>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-1.5">
          <span className="truncate text-xs font-medium">{entry.label || 'Untitled analysis'}</span>
          {isLatest && (
            <Badge variant="secondary" className="shrink-0 bg-emerald-100 px-1.5 py-0 text-[9px] text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300">
              LATEST
            </Badge>
          )}
        </div>
        <span className="text-[10px] text-muted-foreground">
          {entry.presentCount}/{entry.totalKeywords} keywords · {timeAgo}
        </span>
      </div>
    </li>
  );
}

function formatTimeAgo(ts: number): string {
  const diff = Date.now() - ts;
  const min = Math.floor(diff / 60000);
  const hr = Math.floor(min / 60);
  const day = Math.floor(hr / 24);
  if (day > 0) return `${day}d ago`;
  if (hr > 0) return `${hr}h ago`;
  if (min > 0) return `${min}m ago`;
  return 'just now';
}
