'use client';

import * as React from 'react';
import { Download, FileJson, FileSpreadsheet, Check } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { toast } from 'sonner';
import type { ScoreResult } from '@/lib/keywords';

interface Props {
  result: ScoreResult;
  paid: boolean;
}

/**
 * Export the analysis result as CSV or JSON. Runs entirely client-side — no
 * server round-trip. Free users get a watermarked export; paid users get the
 * full keyword list with frequencies.
 */
export function ExportButton({ result, paid }: Props) {
  const [done, setDone] = React.useState<string | null>(null);

  function download(filename: string, content: string, mime: string) {
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }

  function exportCSV() {
    const rows: string[] = [];
    rows.push('Type,Keyword,Frequency,Location,Match Strength');
    for (const k of result.present) {
      rows.push(
        `Present,"${k.keyword.replace(/"/g, '""')}",${k.frequency},"${k.location}",${k.matchStrength}`
      );
    }
    // Free users only see the top 5 missing keywords in the export.
    const missingToShow = paid ? result.missing : result.missing.slice(0, 5);
    const hiddenNote = paid ? '' : ` (${result.missing.length - 5} more hidden — unlock to export all)`;
    for (const k of missingToShow) {
      rows.push(`Missing,"${k.keyword.replace(/"/g, '""')}",${k.frequency},—,—${hiddenNote}`);
    }
    rows.push('');
    rows.push(`ATS Score,${result.score}`);
    rows.push(`Keywords Found,${result.present.length} of ${result.totalKeywords}`);
    if (!paid) rows.push('Note,Exported with ATS Match (free) — unlock for $1 for the full report.');

    download('ats-match-report.csv', rows.join('\n'), 'text/csv;charset=utf-8;');
    flash('CSV');
  }

  function exportJSON() {
    const data = {
      score: result.score,
      totalKeywords: result.totalKeywords,
      present: result.present.map((k) => ({
        keyword: k.keyword,
        frequency: k.frequency,
        location: k.location,
        matchStrength: k.matchStrength,
      })),
      missing: paid
        ? result.missing
        : result.missing.slice(0, 5).concat({
            keyword: `[${result.missing.length - 5} more hidden — unlock to export all]`,
            frequency: 0,
          }),
      suggestions: result.suggestions,
      exportedAt: new Date().toISOString(),
      tier: paid ? 'paid' : 'free',
    };
    download('ats-match-report.json', JSON.stringify(data, null, 2), 'application/json');
    flash('JSON');
  }

  function flash(label: string) {
    setDone(label);
    toast.success(`${label} report downloaded.`);
    setTimeout(() => setDone(null), 2000);
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" size="sm" className="gap-1.5">
          {done ? (
            <>
              <Check className="size-4 text-emerald-600" />
              {done} saved!
            </>
          ) : (
            <>
              <Download className="size-4" />
              Export
            </>
          )}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-44">
        <DropdownMenuItem onClick={exportCSV} className="gap-2 cursor-pointer">
          <FileSpreadsheet className="size-4 text-emerald-600" />
          <div className="flex flex-col">
            <span className="text-sm font-medium">CSV</span>
            <span className="text-[11px] text-muted-foreground">Spreadsheet</span>
          </div>
        </DropdownMenuItem>
        <DropdownMenuItem onClick={exportJSON} className="gap-2 cursor-pointer">
          <FileJson className="size-4 text-amber-600" />
          <div className="flex flex-col">
            <span className="text-sm font-medium">JSON</span>
            <span className="text-[11px] text-muted-foreground">Structured data</span>
          </div>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
