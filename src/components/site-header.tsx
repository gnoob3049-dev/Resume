'use client';

import Link from 'next/link';
import { ShieldCheck, Sparkles, Swords } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ThemeToggle } from '@/components/theme-toggle';
import { useAtsStore, isPaid } from '@/lib/store';
import { useUnlockVerifier } from '@/hooks/use-unlock';

export function SiteHeader() {
  const paidTier = useAtsStore((s) => s.paidTier);
  // Verify unlock cookie on mount (sets paidTier if valid).
  useUnlockVerifier();

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border/60 bg-background/80 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="mx-auto flex h-16 max-w-6xl items-center gap-3 px-4 sm:px-6">
        <Link href="/" className="group flex items-center gap-2">
          <span className="flex size-9 items-center justify-center rounded-xl bg-emerald-600 text-white shadow-sm transition-transform group-hover:scale-105">
            <ShieldCheck className="size-5" />
          </span>
          <span className="flex flex-col leading-none">
            <span className="text-[15px] font-bold tracking-tight">ATS Match</span>
            <span className="text-[10px] font-medium uppercase tracking-[0.16em] text-muted-foreground">
              keyword optimizer
            </span>
          </span>
        </Link>

        <nav className="ml-6 hidden items-center gap-1 text-sm md:flex">
          <Link
            href="/#how"
            className="rounded-md px-3 py-2 text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
          >
            How it works
          </Link>
          <Link
            href="/compare"
            className="flex items-center gap-1.5 rounded-md px-3 py-2 text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
          >
            <Swords className="size-3.5" />
            Compare jobs
          </Link>
          <Link
            href="/#pricing"
            className="rounded-md px-3 py-2 text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
          >
            Why $1
          </Link>
          <Link
            href="/#faq"
            className="rounded-md px-3 py-2 text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
          >
            FAQ
          </Link>
        </nav>

        <div className="ml-auto flex items-center gap-2">
          {isPaid(paidTier) ? (
            <Badge
              variant="secondary"
              className="hidden gap-1 border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-900 dark:bg-emerald-950 dark:text-emerald-300 sm:inline-flex"
            >
              <Sparkles className="size-3" />
              {paidTier === 'pro' ? 'Pro' : paidTier === 'supporter' ? 'Supporter' : 'Unlocked'}
            </Badge>
          ) : (
            <Button asChild size="sm" className="bg-emerald-600 text-white hover:bg-emerald-700">
              <Link href="/#pricing">
                <Sparkles className="size-4" />
                Unlock $1
              </Link>
            </Button>
          )}
          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}
