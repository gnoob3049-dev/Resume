'use client';

import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import type { ScoreResult } from '@/lib/keywords';



interface AtsState {
  /** The most recent analysis result (kept client-side only — never sent up). */
  result: ScoreResult | null;
  resumeText: string;
  jobText: string;
  /** Anonymous identity for usage tracking. */
  anonCookie: string;
  setInputs: (resume: string, job: string) => void;
  setResult: (r: ScoreResult | null) => void;
  clear: () => void;
}

function genAnonId(): string {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) {
    return crypto.randomUUID();
  }
  return 'anon-' + Math.random().toString(36).slice(2) + Date.now().toString(36);
}

export const useAtsStore = create<AtsState>()(
  persist(
    (set) => ({
      result: null,
      resumeText: '',
      jobText: '',
      anonCookie: genAnonId(),
      setInputs: (resumeText, jobText) => set({ resumeText, jobText }),
      setResult: (result) => set({ result }),
      clear: () => set({ result: null, resumeText: '', jobText: '' }),
    }),
    {
      name: 'ats-match-store',
      storage: createJSONStorage(() => localStorage),
      // Only persist the anonymous identity. The paid tier is reconciled from
      // the unlock cookie on every load (single source of truth), and the
      // resume/job text + result are kept in-memory only for privacy.
      partialize: (s) => ({
        anonCookie: s.anonCookie,
      }),
    }
  )
);

