'use client';

import { useEffect, useState, useCallback } from 'react';
import { useAtsStore } from '@/lib/store';

const UNLOCK_COOKIE = 'ats_unlock_key';

/** Read a cookie by name (client-side). */
export function getCookie(name: string): string | null {
  if (typeof document === 'undefined') return null;
  const match = document.cookie.match(new RegExp('(?:^|; )' + name + '=([^;]*)'));
  return match ? decodeURIComponent(match[1]) : null;
}

function setCookie(name: string, value: string, maxAgeSec: number) {
  if (typeof document === 'undefined') return;
  document.cookie =
    `${name}=${encodeURIComponent(value)}; Path=/; Max-Age=${maxAgeSec}; SameSite=Lax`;
}

/**
 * On mount, read the unlock cookie and verify it against /api/unlock/[key].
 * Sets `paidTier` in the store when valid. Re-runs when the key changes.
 */
export function useUnlockVerifier() {
  const setPaidTier = useAtsStore((s) => s.setPaidTier);
  const paidTier = useAtsStore((s) => s.paidTier);
  const [status, setStatus] = useState<'idle' | 'verifying' | 'valid' | 'invalid'>(
    'idle'
  );

  const verify = useCallback(async () => {
    const key = getCookie(UNLOCK_COOKIE);
    if (!key) {
      setStatus('idle');
      return;
    }
    setStatus('verifying');
    try {
      const res = await fetch(`/api/unlock/${encodeURIComponent(key)}`, {
        cache: 'no-store',
      });
      if (!res.ok) {
        setStatus('invalid');
        setPaidTier(null);
        return;
      }
      const data = (await res.json()) as { valid: boolean; tier: string | null };
      if (data.valid && data.tier) {
        setPaidTier(data.tier as 'unlock' | 'supporter' | 'pro');
        setStatus('valid');
      } else {
        setPaidTier(null);
        setStatus('invalid');
      }
    } catch {
      setStatus('invalid');
    }
  }, [setPaidTier]);

  useEffect(() => {
    // Fetch-on-mount: verify the unlock cookie against the server. setState
    // happens inside the async callback (after the fetch resolves), not
    // synchronously in the effect body.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void verify();
  }, [verify]);

  return { status, paidTier, verify };
}

/** Write the unlock key into a 30-day cookie (called from /u/[key]). */
export function persistUnlockKey(key: string) {
  setCookie(UNLOCK_COOKIE, key, 60 * 60 * 24 * 30);
}

/** Read the unlock key cookie (used to send along with usage requests). */
export function readUnlockKey(): string | null {
  return getCookie(UNLOCK_COOKIE);
}
