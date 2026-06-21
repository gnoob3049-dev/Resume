'use client';

import { ShieldCheck } from 'lucide-react';

interface Props {
  score: number;
  totalKeywords: number;
  presentCount: number;
  missingCount: number;
  date?: Date;
}

/**
 * PrintHeader — a branded header that appears ONLY when printing / saving as
 * PDF. Hidden on screen (print:block), visible on paper. Includes the ATS
 * Match logo, report date, and key stats so the printed PDF looks professional.
 */
export function PrintHeader({ score, totalKeywords, presentCount, missingCount, date }: Props) {
  const reportDate = date ?? new Date();
  const dateStr = reportDate.toLocaleDateString('en', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  return (
    <div className="hidden print:block print:mb-6">
      {/* Branded header bar */}
      <div className="flex items-center justify-between border-b-2 border-emerald-600 pb-3">
        <div className="flex items-center gap-2">
          <span className="flex size-8 items-center justify-center rounded-lg bg-emerald-600 text-white">
            <ShieldCheck className="size-5" />
          </span>
          <div>
            <h1 className="text-lg font-bold leading-none">ATS Match</h1>
            <p className="text-[10px] uppercase tracking-wider text-muted-foreground">
              Keyword Optimization Report
            </p>
          </div>
        </div>
        <div className="text-right text-xs text-muted-foreground">
          <p>{dateStr}</p>
          <p>Generated client-side · atsmatch.app</p>
        </div>
      </div>

      {/* Summary stats */}
      <div className="mt-4 grid grid-cols-4 gap-3 text-center">
        <div className="rounded-lg border p-2">
          <div className="text-2xl font-bold tabular-nums">{score}</div>
          <div className="text-[9px] uppercase tracking-wide text-muted-foreground">ATS Score</div>
        </div>
        <div className="rounded-lg border p-2">
          <div className="text-2xl font-bold tabular-nums">{totalKeywords}</div>
          <div className="text-[9px] uppercase tracking-wide text-muted-foreground">Keywords</div>
        </div>
        <div className="rounded-lg border p-2">
          <div className="text-2xl font-bold tabular-nums text-emerald-600">{presentCount}</div>
          <div className="text-[9px] uppercase tracking-wide text-muted-foreground">Found</div>
        </div>
        <div className="rounded-lg border p-2">
          <div className="text-2xl font-bold tabular-nums text-red-600">{missingCount}</div>
          <div className="text-[9px] uppercase tracking-wide text-muted-foreground">Missing</div>
        </div>
      </div>
    </div>
  );
}
