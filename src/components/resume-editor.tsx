'use client';

import * as React from 'react';
import { Pencil, Check, X, RefreshCw, Sparkles } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';
import { analyze, scoreBand } from '@/lib/keywords';

interface Props {
  resumeText: string;
  jobText: string;
  currentScore: number;
  onReanalyze: (newResumeText: string) => void;
}

/**
 * Resume Editor with Live Re-score — lets the user edit their resume directly
 * on the result page and see the ATS score update in real-time. This creates
 * an iterative improvement loop: see gaps → add keywords → watch score rise.
 *
 * The re-score runs entirely client-side (debounced 400ms). When the user is
 * happy with their edits, they click "Apply" to update the full report.
 */
export function ResumeEditor({ resumeText, jobText, currentScore, onReanalyze }: Props) {
  const [editing, setEditing] = React.useState(false);
  const [draft, setDraft] = React.useState(resumeText);
  const [liveScore, setLiveScore] = React.useState<number | null>(null);
  const [liveFound, setLiveFound] = React.useState<{ present: number; total: number } | null>(null);

  // Reset draft when the source resume changes (e.g. new analysis).
  React.useEffect(() => {
    setDraft(resumeText);
  }, [resumeText]);

  // Debounced live re-score while editing.
  React.useEffect(() => {
    if (!editing) return;
    if (draft.trim().length < 30 || jobText.trim().length < 30) {
      setLiveScore(null);
      setLiveFound(null);
      return;
    }
    const timer = setTimeout(() => {
      const result = analyze(draft, jobText);
      setLiveScore(result.score);
      setLiveFound({ present: result.present.length, total: result.totalKeywords });
    }, 400);
    return () => clearTimeout(timer);
  }, [draft, jobText, editing]);

  const scoreDelta = liveScore !== null ? liveScore - currentScore : 0;
  const band = liveScore !== null ? scoreBand(liveScore) : null;

  function handleApply() {
    onReanalyze(draft);
    setEditing(false);
    toast.success('Resume updated — report re-scored.');
  }

  function handleCancel() {
    setDraft(resumeText);
    setEditing(false);
    setLiveScore(null);
    setLiveFound(null);
  }

  return (
    <Card className={cn('transition-all', editing && 'ring-2 ring-emerald-400/40')}>
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2 text-base">
            <span className="flex size-7 items-center justify-center rounded-lg bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-400">
              <Pencil className="size-4" />
            </span>
            Resume editor
            {editing && <Badge className="ml-1 bg-emerald-600 text-white">Editing</Badge>}
          </CardTitle>
          {!editing ? (
            <Button
              variant="outline"
              size="sm"
              className="gap-1.5"
              onClick={() => setEditing(true)}
              data-action="edit-resume"
            >
              <Pencil className="size-3.5" />
              Edit & re-score
            </Button>
          ) : (
            <div className="flex items-center gap-2">
              <Button
                variant="ghost"
                size="sm"
                className="gap-1.5"
                onClick={handleCancel}
              >
                <X className="size-3.5" />
                Cancel
              </Button>
              <Button
                size="sm"
                className="gap-1.5 bg-emerald-600 text-white hover:bg-emerald-700"
                onClick={handleApply}
              >
                <Check className="size-3.5" />
                Apply changes
              </Button>
            </div>
          )}
        </div>
      </CardHeader>
      <CardContent>
        {!editing ? (
          <div className="rounded-lg border border-dashed bg-muted/20 p-4 text-center">
            <p className="text-sm text-muted-foreground">
              Edit your resume here to see your ATS score update in real-time.
              Add the missing keywords above and watch your score climb.
            </p>
            <Button
              variant="outline"
              size="sm"
              className="mt-3 gap-1.5"
              onClick={() => setEditing(true)}
              data-action="edit-resume"
            >
              <Pencil className="size-3.5" />
              Start editing
            </Button>
          </div>
        ) : (
          <div className="space-y-3">
            <Textarea
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              className="min-h-[300px] resize-y font-mono text-[13px] leading-relaxed"
              spellCheck={false}
              placeholder="Edit your resume text here…"
              aria-label="Resume editor"
            />

            {/* Live score feedback */}
            {liveScore !== null && band && liveFound && (
              <div className="flex flex-wrap items-center gap-3 rounded-xl border bg-muted/30 p-3 animate-in fade-in slide-in-from-bottom-2 duration-300">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-medium text-muted-foreground">Live score:</span>
                  <span
                    className={cn(
                      'text-2xl font-bold tabular-nums',
                      band.tone === 'low'
                        ? 'text-red-600 dark:text-red-400'
                        : band.tone === 'mid'
                        ? 'text-amber-600 dark:text-amber-400'
                        : 'text-emerald-600 dark:text-emerald-400'
                    )}
                  >
                    {liveScore}
                  </span>
                  <span className="text-xs text-muted-foreground">/ 100</span>
                </div>

                {scoreDelta !== 0 && (
                  <Badge
                    className={cn(
                      'gap-1 tabular-nums',
                      scoreDelta > 0
                        ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300'
                        : 'bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-300'
                    )}
                  >
                    {scoreDelta > 0 ? '+' : ''}
                    {scoreDelta}
                  </Badge>
                )}

                <div className="ml-auto flex items-center gap-2 text-xs text-muted-foreground">
                  <span>{liveFound.present}/{liveFound.total} keywords</span>
                  <span>·</span>
                  <span>{band.label}</span>
                </div>
              </div>
            )}

            {liveScore === null && (
              <p className="text-xs text-muted-foreground">
                Add more resume text (30+ characters) to see the live score.
              </p>
            )}

            <div className="flex items-center gap-2 rounded-lg border border-emerald-200/60 bg-emerald-50/40 p-3 text-xs text-emerald-700 dark:border-emerald-900/50 dark:bg-emerald-950/20 dark:text-emerald-300">
              <Sparkles className="size-3.5 shrink-0" />
              <span>
                Tip: copy missing keywords from the panel above and paste them
                into the relevant section of your resume.
              </span>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
