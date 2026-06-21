'use client';

import * as React from 'react';

/**
 * useKeyboardShortcuts — registers global keyboard shortcuts and dispatches
 * custom events that pages/components can listen to.
 *
 * Shortcuts (ignored when typing in inputs):
 * - `?`     toggle the shortcuts overlay
 * - `Esc`   close overlays / dialogs (dispatched as 'ats-close')
 * - `a`     run analysis (homepage) — 'ats-analyze'
 * - `s`     load sample data (homepage) — 'ats-sample'
 * - `p`     print / save as PDF (result page) — 'ats-print'
 * - `e`     edit resume (result page) — 'ats-edit'
 * - `u`     open unlock dialog — 'ats-unlock'
 * - `/`     focus the resume textarea (homepage) — 'ats-focus-input'
 * - `d`     toggle theme — 'ats-toggle-theme'
 * - `g h`   go home — navigates to /
 * - `g c`   go compare — navigates to /compare
 *
 * The `g` key sets a 1-second window during which the next key is interpreted
 * as the second half of a `g <key>` sequence.
 */
export function useKeyboardShortcuts() {
  const [overlayOpen, setOverlayOpen] = React.useState(false);
  const gPressedAt = React.useRef<number>(0);

  React.useEffect(() => {
    function handler(e: KeyboardEvent) {
      const tag = (e.target as HTMLElement)?.tagName;
      const isInput =
        tag === 'INPUT' || tag === 'TEXTAREA' || (e.target as HTMLElement)?.isContentEditable;
      const key = e.key;

      // Escape always works (even in inputs) to close things.
      if (key === 'Escape') {
        setOverlayOpen(false);
        window.dispatchEvent(new CustomEvent('ats-close'));
        return;
      }

      if (isInput) return;

      // `?` toggles the overlay.
      if (key === '?') {
        e.preventDefault();
        setOverlayOpen((v) => !v);
        return;
      }

      // `g` starts a sequence — remember the timestamp.
      if (key === 'g' || key === 'G') {
        gPressedAt.current = Date.now();
        return;
      }

      // Check for `g <key>` sequence (within 1 second).
      if (gPressedAt.current && Date.now() - gPressedAt.current < 1000) {
        gPressedAt.current = 0;
        if (key === 'h' || key === 'H') {
          e.preventDefault();
          window.location.href = '/';
          return;
        }
        if (key === 'c' || key === 'C') {
          e.preventDefault();
          window.location.href = '/compare';
          return;
        }
        // Not a recognized sequence — fall through to single-key handling.
      }

      // Single-key shortcuts.
      switch (key.toLowerCase()) {
        case 'a':
          e.preventDefault();
          window.dispatchEvent(new CustomEvent('ats-analyze'));
          break;
        case 's':
          e.preventDefault();
          window.dispatchEvent(new CustomEvent('ats-sample'));
          break;
        case 'p':
          e.preventDefault();
          window.dispatchEvent(new CustomEvent('ats-print'));
          break;
        case 'e':
          e.preventDefault();
          window.dispatchEvent(new CustomEvent('ats-edit'));
          break;
        case 'u':
          e.preventDefault();
          window.dispatchEvent(new CustomEvent('ats-unlock'));
          break;
        case '/':
          e.preventDefault();
          window.dispatchEvent(new CustomEvent('ats-focus-input'));
          break;
        case 'd':
          e.preventDefault();
          window.dispatchEvent(new CustomEvent('ats-toggle-theme'));
          break;
      }
    }
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, []);

  return { overlayOpen, setOverlayOpen };
}
