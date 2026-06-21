'use client';

import * as React from 'react';
import { Keyboard, X } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface Shortcut {
  keys: string[];
  label: string;
  description: string;
}

const SHORTCUTS: Shortcut[] = [
  { keys: ['?'], label: 'Show shortcuts', description: 'Open this help overlay' },
  { keys: ['Esc'], label: 'Close', description: 'Close dialogs / overlays' },
  { keys: ['A'], label: 'Analyze', description: 'Run analysis (on homepage)' },
  { keys: ['S'], label: 'Sample data', description: 'Load sample resume + job' },
  { keys: ['P'], label: 'Print / PDF', description: 'Open print dialog (on result page)' },
  { keys: ['E'], label: 'Edit resume', description: 'Open the resume editor (on result page)' },
  { keys: ['U'], label: 'Unlock', description: 'Open the unlock dialog' },
  { keys: ['/'], label: 'Focus search', description: 'Jump to the resume input' },
  { keys: ['D'], label: 'Toggle theme', description: 'Switch light / dark mode' },
  { keys: ['G', 'H'], label: 'Go home', description: 'Navigate to homepage' },
  { keys: ['G', 'C'], label: 'Go compare', description: 'Navigate to job comparison' },
];

/**
 * KeyboardShortcuts — a help overlay triggered by pressing `?`. Also renders a
 * small floating button (bottom-right) to open the overlay with a mouse.
 */
export function KeyboardShortcuts() {
  const [open, setOpen] = React.useState(false);

  React.useEffect(() => {
    function handler(e: KeyboardEvent) {
      // Ignore if the user is typing in an input/textarea.
      const tag = (e.target as HTMLElement)?.tagName;
      const isInput = tag === 'INPUT' || tag === 'TEXTAREA' || (e.target as HTMLElement)?.isContentEditable;

      if (e.key === '?' && !isInput) {
        e.preventDefault();
        setOpen((v) => !v);
        return;
      }
      if (e.key === 'Escape') {
        setOpen(false);
      }
    }
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, []);

  return (
    <>
      {/* Floating button */}
      <button
        onClick={() => setOpen(true)}
        className="fixed bottom-4 right-4 z-40 flex size-10 items-center justify-center rounded-full border bg-background/80 text-muted-foreground shadow-lg backdrop-blur transition-all hover:scale-110 hover:text-foreground print:hidden"
        aria-label="Keyboard shortcuts"
        title="Press ? for keyboard shortcuts"
      >
        <Keyboard className="size-4" />
      </button>

      {/* Overlay */}
      {open && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 animate-in fade-in duration-200"
          onClick={() => setOpen(false)}
        >
          <div
            className="relative w-full max-w-lg rounded-2xl border bg-card p-6 shadow-2xl animate-in zoom-in-95 slide-in-from-bottom-4 duration-200"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={() => setOpen(false)}
              className="absolute right-4 top-4 text-muted-foreground transition-colors hover:text-foreground"
              aria-label="Close"
            >
              <X className="size-5" />
            </button>

            <div className="mb-5 flex items-center gap-3">
              <span className="flex size-10 items-center justify-center rounded-xl bg-emerald-600 text-white">
                <Keyboard className="size-5" />
              </span>
              <div>
                <h2 className="text-lg font-bold">Keyboard shortcuts</h2>
                <p className="text-sm text-muted-foreground">Work anywhere in the app</p>
              </div>
            </div>

            <ul className="grid gap-2 sm:grid-cols-2">
              {SHORTCUTS.map((s, i) => (
                <li
                  key={i}
                  className="flex items-center gap-3 rounded-lg border bg-muted/20 p-2.5"
                >
                  <span className="flex shrink-0 items-center gap-1">
                    {s.keys.map((k, j) => (
                      <kbd
                        key={j}
                        className="inline-flex h-6 min-w-6 items-center justify-center rounded border bg-background px-1.5 font-mono text-xs font-semibold shadow-sm"
                      >
                        {k}
                      </kbd>
                    ))}
                  </span>
                  <div className="min-w-0">
                    <p className="text-xs font-semibold">{s.label}</p>
                    <p className="truncate text-[11px] text-muted-foreground">{s.description}</p>
                  </div>
                </li>
              ))}
            </ul>

            <p className="mt-5 text-center text-xs text-muted-foreground">
              Press <kbd className="rounded border bg-muted px-1.5 py-0.5 font-mono text-xs">?</kbd> anywhere to open this, <kbd className="rounded border bg-muted px-1.5 py-0.5 font-mono text-xs">Esc</kbd> to close.
            </p>
          </div>
        </div>
      )}
    </>
  );
}
