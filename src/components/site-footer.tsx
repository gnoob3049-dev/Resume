import Link from 'next/link';
import { ShieldCheck, Github, Mail } from 'lucide-react';

export function SiteFooter() {
  const year = new Date().getFullYear();
  return (
    <footer className="relative mt-auto border-t border-border/40 bg-muted/20">
      {/* Gradient top border */}
      <div className="absolute top-0 left-0 right-0 h-[1px] bg-gradient-to-r from-transparent via-emerald-500/30 to-transparent" />

      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <div className="grid gap-8 md:grid-cols-[1.5fr_1fr_1fr]">
          <div>
            <div className="flex items-center gap-2">
              <span className="flex size-8 items-center justify-center rounded-lg bg-gradient-to-br from-emerald-500 to-teal-600 text-white shadow-sm">
                <ShieldCheck className="size-4" />
              </span>
              <span className="text-sm font-bold">ATS Match</span>
            </div>
            <p className="mt-3 max-w-xs text-sm text-muted-foreground">
              Honest, client-side keyword matching for $1 lifetime. No AI fluff,
              no subscription, no data leaving your browser.
            </p>
            <div className="mt-4 flex items-center gap-3 text-muted-foreground">
              <a
                href="mailto:hello@atsmatch.app"
                className="transition-all duration-200 hover:text-emerald-600 hover:scale-110"
                aria-label="Email"
              >
                <Mail className="size-4" />
              </a>
              <a
                href="#"
                className="transition-all duration-200 hover:text-foreground hover:scale-110"
                aria-label="GitHub"
              >
                <Github className="size-4" />
              </a>
            </div>
          </div>

          <div className="text-sm">
            <h4 className="mb-3 font-semibold">Product</h4>
            <ul className="space-y-2 text-muted-foreground">
              <li><Link href="/#how" className="transition-colors hover:text-foreground">How it works</Link></li>
              <li><Link href="/#pricing" className="transition-colors hover:text-foreground">Why $1</Link></li>
              <li><Link href="/#faq" className="transition-colors hover:text-foreground">FAQ</Link></li>
              <li>
                <button
                  onClick={() => window.dispatchEvent(new CustomEvent('ats-start-tour'))}
                  className="transition-colors hover:text-foreground"
                >
                  Take the tour
                </button>
              </li>
            </ul>
          </div>

          <div className="text-sm">
            <h4 className="mb-3 font-semibold">Legal</h4>
            <ul className="space-y-2 text-muted-foreground">
              <li><Link href="/#privacy" className="transition-colors hover:text-foreground">Privacy</Link></li>
              <li><Link href="/#terms" className="transition-colors hover:text-foreground">Terms</Link></li>
              <li><Link href="/#contact" className="transition-colors hover:text-foreground">Contact</Link></li>
              <li><Link href="/help" className="transition-colors hover:text-foreground">Help & Support</Link></li>
              <li><Link href="/admin" className="transition-colors hover:text-foreground">Admin</Link></li>
            </ul>
          </div>
        </div>

        <div className="mt-8 overflow-hidden rounded-xl border border-amber-200/60 bg-amber-50/50 p-4 text-xs text-amber-800 backdrop-blur-sm dark:border-amber-900/40 dark:bg-amber-950/30 dark:text-amber-200">
          <strong className="font-semibold">Disclaimer:</strong> ATS Match is an
          independent tool. Not affiliated with any Applicant Tracking System or
          employer. We do not guarantee interviews or job offers. Keyword
          matching is a transparent heuristic, not a prediction of recruiter
          decisions.
        </div>

        <div className="mt-6 flex flex-col items-start justify-between gap-2 text-xs text-muted-foreground sm:flex-row sm:items-center">
          <p>© {year} ATS Match. Your resume text never leaves your browser.</p>
          <p className="font-mono text-[11px]">v1.0 · client-side analysis</p>
        </div>
      </div>
    </footer>
  );
}
