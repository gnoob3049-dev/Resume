'use client';

import * as React from 'react';

export interface ScoreHistoryEntry {
  id: string;
  score: number;
  presentCount: number;
  totalKeywords: number;
  timestamp: number;
  label: string; // short label for the analysis (e.g. "Senior Frontend Engineer")
}

const STORAGE_KEY = 'ats-score-history';
const MAX_ENTRIES = 10;

/** Load score history from localStorage. */
function loadHistory(): ScoreHistoryEntry[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.slice(0, MAX_ENTRIES);
  } catch {
    return [];
  }
}

/** Save score history to localStorage. */
function saveHistory(entries: ScoreHistoryEntry[]) {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(entries.slice(0, MAX_ENTRIES)));
  } catch {
    // localStorage might be full or disabled — silently ignore.
  }
}

/** Add a new entry to the score history. Returns the updated list. */
export function addScoreEntry(entry: Omit<ScoreHistoryEntry, 'id' | 'timestamp'>): ScoreHistoryEntry[] {
  const existing = loadHistory();
  const newEntry: ScoreHistoryEntry = {
    ...entry,
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    timestamp: Date.now(),
  };
  const updated = [newEntry, ...existing].slice(0, MAX_ENTRIES);
  saveHistory(updated);
  // Dispatch a custom event so same-tab listeners (useScoreHistory) update.
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('ats-score-history-updated'));
  }
  return updated;
}

/** Clear all score history. */
export function clearScoreHistory() {
  saveHistory([]);
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('ats-score-history-updated'));
  }
}

/** Hook that subscribes to score history changes. */
export function useScoreHistory() {
  const [history, setHistory] = React.useState<ScoreHistoryEntry[]>([]);

  React.useEffect(() => {
    setHistory(loadHistory());
    // Listen for storage events (cross-tab updates).
    const handler = (e: StorageEvent) => {
      if (e.key === STORAGE_KEY || e.key === null) {
        setHistory(loadHistory());
      }
    };
    // Custom event for same-tab updates (when addScoreEntry is called directly).
    const customHandler = () => setHistory(loadHistory());
    window.addEventListener('storage', handler);
    window.addEventListener('ats-score-history-updated', customHandler);
    return () => {
      window.removeEventListener('storage', handler);
      window.removeEventListener('ats-score-history-updated', customHandler);
    };
  }, []);

  const add = React.useCallback((entry: Omit<ScoreHistoryEntry, 'id' | 'timestamp'>) => {
    const updated = addScoreEntry(entry);
    setHistory(updated);
  }, []);

  const clear = React.useCallback(() => {
    clearScoreHistory();
    setHistory([]);
  }, []);

  return { history, add, clear };
}

/** Derive a short label from a job description (first meaningful line). */
export function deriveLabel(jobText: string): string {
  const lines = jobText.split('\n').map((l) => l.trim()).filter(Boolean);
  // Skip common headers like "About the role", "Requirements", etc.
  const skip = /^(about|requirements?|what|responsibilities?|qualifications?|nice|we|the|our|join|looking)/i;
  for (const line of lines) {
    if (line.length > 60) continue; // skip long paragraphs
    if (skip.test(line)) continue;
    return line.slice(0, 50);
  }
  // Fallback: first 50 chars of the text.
  return jobText.trim().slice(0, 50);
}
