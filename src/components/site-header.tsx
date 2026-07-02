'use client';

import Link from 'next/link';
import { ShieldCheck, Swords } from 'lucide-react';
import { ThemeToggle } from '@/components/theme-toggle';

export function SiteHeader() {

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border/40 bg-background/70 backdrop-blur-xl backdrop-saturate-150 supports-[backdrop-filter]:bg-background/50">
      {/* Animated gradient bottom border */}
      <div className="absolute bottom-0 left-0 right-0 h-[1px] bg-gradient-to-r from-transparent via-emerald-500/40 to-transparent" />

      <div className="mx-auto flex h-16 max-w-6xl items-center gap-3 px-4 sm:px-6">
        <Link href="/" className="group flex items-center gap-2">
          <span className="flex size-9 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 text-white shadow-md shadow-emerald-600/20 transition-all duration-300 group-hover:scale-110 group-hover:shadow-lg group-hover:shadow-emerald-600/30">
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
            className="nav-underline rounded-md px-3 py-2 text-muted-foreground transition-colors hover:text-foreground"
          >
            How it works
          </Link>
          <Link
            href="/compare"
            className="nav-underline flex items-center gap-1.5 rounded-md px-3 py-2 text-muted-foreground transition-colors hover:text-foreground"
          >
            <Swords className="size-3.5" />
            Compare jobs
          </Link>

          <Link
            href="/#faq"
            className="nav-underline rounded-md px-3 py-2 text-muted-foreground transition-colors hover:text-foreground"
          >
            FAQ
          </Link>
        </nav>

        <div className="ml-auto flex items-center gap-2">
          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}
