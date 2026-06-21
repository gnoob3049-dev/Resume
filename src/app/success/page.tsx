'use client';

import * as React from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { MailCheck, ArrowRight, Sparkles, KeyRound } from 'lucide-react';
import { PageShell } from '@/components/page-shell';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

export default function SuccessPage() {
  const params = useSearchParams();
  const demoKey = params.get('key');
  const isDemo = params.get('demo') === '1';

  return (
    <PageShell>
      <div className="mx-auto flex min-h-[70vh] max-w-lg flex-col items-center justify-center px-4 py-12 text-center">
        <div className="mb-5 flex size-16 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300">
          <MailCheck className="size-8" />
        </div>

        {isDemo && (
          <Badge className="mb-3 bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300">
            Demo mode
          </Badge>
        )}

        <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
          Check your email for your unlock link
        </h1>
        <p className="mt-3 text-muted-foreground">
          We just sent a one-click unlock link to the email you entered. Click it
          once and every paid feature unlocks on this device for 30 days — no
          password, no account.
        </p>

        <Card className="mt-8 w-full text-left">
          <CardContent className="space-y-3 p-5">
            <h2 className="flex items-center gap-2 text-sm font-semibold">
              <KeyRound className="size-4 text-emerald-600" />
              What happens next
            </h2>
            <ol className="space-y-2.5 text-sm text-muted-foreground">
              <li className="flex gap-2">
                <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-emerald-600 text-[11px] font-bold text-white">1</span>
                Open the email from ATS Match (check spam if needed).
              </li>
              <li className="flex gap-2">
                <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-emerald-600 text-[11px] font-bold text-white">2</span>
                Click the green "Unlock my account" button.
              </li>
              <li className="flex gap-2">
                <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-emerald-600 text-[11px] font-bold text-white">3</span>
                You're redirected home — every feature is unlocked.
              </li>
            </ol>
          </CardContent>
        </Card>

        {isDemo && demoKey && (
          <div className="mt-5 w-full rounded-xl border border-amber-200 bg-amber-50 p-4 text-left text-sm dark:border-amber-900/50 dark:bg-amber-950/30">
            <p className="font-semibold text-amber-800 dark:text-amber-200">
              Demo shortcut
            </p>
            <p className="mt-1 text-amber-700 dark:text-amber-300">
              No email was actually sent (no Resend key configured). Open your
              unlock link directly:
            </p>
            <Button asChild className="mt-3 gap-2 bg-emerald-600 text-white hover:bg-emerald-700">
              <Link href={`/u/${demoKey}`}>
                <Sparkles className="size-4" /> Open my unlock link
                <ArrowRight className="size-4" />
              </Link>
            </Button>
          </div>
        )}

        <Button asChild variant="ghost" className="mt-6 gap-1.5">
          <Link href="/">Back to home</Link>
        </Button>
      </div>
    </PageShell>
  );
}
