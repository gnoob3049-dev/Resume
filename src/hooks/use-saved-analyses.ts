'use client';

import * as React from 'react';
import type { ScoreResult } from '@/lib/keywords';

export interface SavedAnalysis {
  id: string;
  label: string;
  score: number;
  presentCount: number;
  totalKeywords: number;
  timestamp: number;
  // Full data needed to restore the analysis
  resumeText: string;
  jobText: string;
  result: ScoreResult;
}

const STORAGE_KEY = 'ats-saved-analyses';
const MAX_SAVED = 20;
const EVENT_NAME = 'ats-saved-analyses-updated';

function loadSaved(): SavedAnalysis[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.slice(0, MAX_SAVED);
  } catch {
    return [];
  }
}

function saveSaved(analyses: SavedAnalysis[]) {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(analyses.slice(0, MAX_SAVED)));
    window.dispatchEvent(new CustomEvent(EVENT_NAME));
  } catch {
    // localStorage full or disabled
  }
}

/** Save an analysis. Returns the updated list. */
export function saveAnalysis(entry: Omit<SavedAnalysis, 'id' | 'timestamp'>): SavedAnalysis[] {
  const existing = loadSaved();
  const newEntry: SavedAnalysis = {
    ...entry,
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    timestamp: Date.now(),
  };
  const updated = [newEntry, ...existing].slice(0, MAX_SAVED);
  saveSaved(updated);
  return updated;
}

/** Remove a saved analysis by ID. */
export function removeSavedAnalysis(id: string): SavedAnalysis[] {
  const existing = loadSaved();
  const updated = existing.filter((a) => a.id !== id);
  saveSaved(updated);
  return updated;
}

/** Clear all saved analyses. */
export function clearSavedAnalyses() {
  saveSaved([]);
}

/** Check if an analysis (by resume+job hash) is already saved. */
export function isAnalysisSaved(resumeText: string, jobText: string): boolean {
  const saved = loadSaved();
  return saved.some(
    (a) => a.resumeText === resumeText && a.jobText === jobText
  );
}

/** Hook that subscribes to saved analyses changes. */
export function useSavedAnalyses() {
  const [saved, setSaved] = React.useState<SavedAnalysis[]>([]);

  React.useEffect(() => {
    setSaved(loadSaved());
    const handler = () => setSaved(loadSaved());
    window.addEventListener('storage', handler);
    window.addEventListener(EVENT_NAME, handler);
    return () => {
      window.removeEventListener('storage', handler);
      window.removeEventListener(EVENT_NAME, handler);
    };
  }, []);

  const save = React.useCallback((entry: Omit<SavedAnalysis, 'id' | 'timestamp'>) => {
    return saveAnalysis(entry);
  }, []);

  const remove = React.useCallback((id: string) => {
    return removeSavedAnalysis(id);
  }, []);

  const clear = React.useCallback(() => {
    clearSavedAnalyses();
  }, []);

  return { saved, save, remove, clear };
}
