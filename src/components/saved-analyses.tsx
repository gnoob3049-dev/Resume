'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import { Bookmark, BookmarkCheck, Trash2, RotateCcw, History } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';
import { useSavedAnalyses, type SavedAnalysis } from '@/hooks/use-saved-analyses';
import { useAtsStore } from '@/lib/store';
import { scoreBand } from '@/lib/keywords';

interface SaveButtonProps {
  resumeText: string;
  jobText: string;
  result: { score: number; present: unknown[]; totalKeywords: number };
}

/** Bookmark button — saves the current analysis for later recall. */
export function SaveButton({ resumeText, jobText, result }: SaveButtonProps) {
  const { save, saved } = useSavedAnalyses();
  const isSaved = saved.some(
    (a) => a.resumeText === resumeText && a.jobText === jobText
  );

  function handleSave() {
    if (isSaved) {
      toast.info('This analysis is already saved.');
      return;
    }
    // Derive a label from the job text (first meaningful line).
    const lines = jobText.split('\n').map((l) => l.trim()).filter(Boolean);
    const skip = /^(about|requirements?|what|responsibilities?|qualifications?|nice|we|the|our|join|looking)/i;
    let label = 'Untitled analysis';
    for (const line of lines) {
      if (line.length > 60) continue;
      if (skip.test(line)) continue;
      label = line.slice(0, 50);
      break;
    }
    save({
      label,
      score: result.score,
      presentCount: (result.present as unknown[]).length,
      totalKeywords: result.totalKeywords,
      resumeText,
      jobText,
      result: result as never,
    });
    toast.success('Analysis saved! Find it in your saved analyses.');
  }

  return (
    <Button
      variant="outline"
      size="sm"
      className="gap-1.5"
      onClick={handleSave}
      disabled={isSaved}
    >
      {isSaved ? (
        <>
          <BookmarkCheck className="size-4 text-emerald-600" />
          Saved
        </>
      ) : (
        <>
          <Bookmark className="size-4" />
          Save
        </>
      )}
    </Button>
  );
}

/** Saved analyses dialog — list, restore, and delete saved analyses. */
export function SavedAnalysesDialog() {
  const router = useRouter();
  const { saved, remove, clear } = useSavedAnalyses();
  const setInputs = useAtsStore((s) => s.setInputs);
  const setResult = useAtsStore((s) => s.setResult);
  const [open, setOpen] = React.useState(false);

  function restore(a: SavedAnalysis) {
    setInputs(a.resumeText, a.jobText);
    setResult(a.result);
    setOpen(false);
    toast.success(`Restored "${a.label}"`);
    router.push('/result');
  }

  function handleRemove(id: string, label: string) {
    remove(id);
    toast.success(`Removed "${label}"`);
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm" className="gap-1.5">
          <History className="size-4" />
          Saved
          {saved.length > 0 && (
            <Badge variant="secondary" className="ml-0.5 px-1.5 py-0 text-[10px] tabular-nums">
              {saved.length}
            </Badge>
          )}
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-lg gap-0 p-0">
        <DialogHeader className="space-y-2 border-b p-6 pb-4">
          <DialogTitle className="flex items-center gap-2 text-lg">
            <Bookmark className="size-5 text-emerald-600" />
            Saved analyses
          </DialogTitle>
          <p className="text-sm text-muted-foreground">
            {saved.length} saved {saved.length === 1 ? 'analysis' : 'analyses'} · stored in your browser only
          </p>
        </DialogHeader>

        <div className="max-h-[60vh] overflow-y-auto p-4 [scrollbar-width:thin]">
          {saved.length === 0 ? (
            <div className="flex flex-col items-center justify-center gap-3 py-12 text-center">
              <span className="flex size-12 items-center justify-center rounded-2xl bg-muted">
                <Bookmark className="size-6 text-muted-foreground" />
              </span>
              <div>
                <p className="text-sm font-medium">No saved analyses yet</p>
                <p className="mt-1 text-xs text-muted-foreground">
                  Run an analysis and click "Save" to bookmark it for later.
                </p>
              </div>
            </div>
          ) : (
            <ul className="space-y-2">
              {saved.map((a) => {
                const band = scoreBand(a.score);
                const tone =
                  band.tone === 'low'
                    ? 'text-red-600 dark:text-red-400'
                    : band.tone === 'mid'
                    ? 'text-amber-600 dark:text-amber-400'
                    : 'text-emerald-600 dark:text-emerald-400';
                return (
                  <li
                    key={a.id}
                    className="group flex items-center gap-3 rounded-lg border p-3 transition-colors hover:bg-muted/40"
                  >
                    <span className={cn('text-2xl font-bold tabular-nums', tone)}>
                      {a.score}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium">{a.label}</p>
                      <p className="text-[11px] text-muted-foreground">
                        {a.presentCount}/{a.totalKeywords} keywords · {formatTimeAgo(a.timestamp)}
                      </p>
                    </div>
                    <div className="flex shrink-0 items-center gap-1">
                      <Button
                        variant="ghost"
                        size="icon"
                        className="size-8 text-emerald-600 hover:bg-emerald-50 hover:text-emerald-700 dark:hover:bg-emerald-950"
                        onClick={() => restore(a)}
                        title="Restore this analysis"
                      >
                        <RotateCcw className="size-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="size-8 text-muted-foreground hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-950"
                        onClick={() => handleRemove(a.id, a.label)}
                        title="Delete this analysis"
                      >
                        <Trash2 className="size-4" />
                      </Button>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {saved.length > 0 && (
          <div className="border-t p-4">
            <Button
              variant="ghost"
              size="sm"
              className="w-full gap-1.5 text-muted-foreground hover:text-red-600"
              onClick={() => {
                clear();
                toast.success('All saved analyses cleared.');
              }}
            >
              <Trash2 className="size-3.5" />
              Clear all
            </Button>
          </div>
        )}
      </DialogContent>
    </Dialog>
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
