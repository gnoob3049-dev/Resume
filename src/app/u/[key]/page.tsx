'use client';

import * as React from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Loader2, CheckCircle2, XCircle, ShieldCheck } from 'lucide-react';
import { PageShell } from '@/components/page-shell';
import { persistUnlockKey } from '@/hooks/use-unlock';
import { useAtsStore } from '@/lib/store';

export default function UnlockPage() {
  const params = useParams<{ key: string }>();
  const router = useRouter();
  const setPaidTier = useAtsStore((s) => s.setPaidTier);
  const [status, setStatus] = React.useState<'verifying' | 'valid' | 'invalid'>(
    'verifying'
  );

  React.useEffect(() => {
    const key = params.key;
    if (!key) {
      setStatus('invalid');
      return;
    }
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch(`/api/unlock/${encodeURIComponent(key)}`, {
          cache: 'no-store',
        });
        const data = (await res.json()) as { valid: boolean; tier: string | null };
        if (cancelled) return;
        if (data.valid && data.tier) {
          persistUnlockKey(key);
          setPaidTier(data.tier as 'unlock' | 'supporter' | 'pro');
          setStatus('valid');
          // Brief success state, then home.
          setTimeout(() => router.replace('/'), 1400);
        } else {
          setStatus('invalid');
        }
      } catch {
        if (!cancelled) setStatus('invalid');
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [params.key, router, setPaidTier]);

  return (
    <PageShell>
      <div className="mx-auto flex min-h-[70vh] max-w-md flex-col items-center justify-center px-4 py-12 text-center">
        {status === 'verifying' && (
          <>
            <Loader2 className="size-10 animate-spin text-emerald-600" />
            <h1 className="mt-5 text-xl font-bold">Verifying your unlock…</h1>
            <p className="mt-2 text-sm text-muted-foreground">
              Checking your unlock key.
            </p>
          </>
        )}

        {status === 'valid' && (
          <>
            <div className="flex size-16 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300">
              <CheckCircle2 className="size-9" />
            </div>
            <h1 className="mt-5 text-2xl font-bold">Unlocked!</h1>
            <p className="mt-2 text-muted-foreground">
              Every feature is now active on this device. Taking you home…
            </p>
            <p className="mt-4 inline-flex items-center gap-1.5 text-xs text-muted-foreground">
              <ShieldCheck className="size-3.5 text-emerald-600" /> 30-day cookie
              stored · no password needed
            </p>
          </>
        )}

        {status === 'invalid' && (
          <>
            <div className="flex size-16 items-center justify-center rounded-2xl bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-300">
              <XCircle className="size-9" />
            </div>
            <h1 className="mt-5 text-2xl font-bold">This unlock link is invalid</h1>
            <p className="mt-2 text-muted-foreground">
              The key may have expired or already been used elsewhere. Try the
              link from your most recent email, or contact support.
            </p>
            <a
              href="/"
              className="mt-6 inline-flex items-center gap-2 rounded-md bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700"
            >
              Back to home
            </a>
          </>
        )}
      </div>
    </PageShell>
  );
}
