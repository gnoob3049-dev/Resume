import Link from 'next/link';
import { ShieldCheck, Github, Mail } from 'lucide-react';

export function SiteFooter() {
  const year = new Date().getFullYear();
  return (
    <footer className="mt-auto border-t border-border/60 bg-muted/30">
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <div className="grid gap-8 md:grid-cols-[1.5fr_1fr_1fr]">
          <div>
            <div className="flex items-center gap-2">
              <span className="flex size-8 items-center justify-center rounded-lg bg-emerald-600 text-white">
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
                className="transition-colors hover:text-foreground"
                aria-label="Email"
              >
                <Mail className="size-4" />
              </a>
              <a
                href="#"
                className="transition-colors hover:text-foreground"
                aria-label="GitHub"
              >
                <Github className="size-4" />
              </a>
            </div>
          </div>

          <div className="text-sm">
            <h4 className="mb-3 font-semibold">Product</h4>
            <ul className="space-y-2 text-muted-foreground">
              <li><Link href="/#how" className="hover:text-foreground">How it works</Link></li>
              <li><Link href="/#pricing" className="hover:text-foreground">Why $1</Link></li>
              <li><Link href="/#faq" className="hover:text-foreground">FAQ</Link></li>
              <li>
                <button
                  onClick={() => window.dispatchEvent(new CustomEvent('ats-start-tour'))}
                  className="hover:text-foreground"
                >
                  Take the tour
                </button>
              </li>
            </ul>
          </div>

          <div className="text-sm">
            <h4 className="mb-3 font-semibold">Legal</h4>
            <ul className="space-y-2 text-muted-foreground">
              <li><Link href="/#privacy" className="hover:text-foreground">Privacy</Link></li>
              <li><Link href="/#terms" className="hover:text-foreground">Terms</Link></li>
              <li><Link href="/#contact" className="hover:text-foreground">Contact</Link></li>
              <li><Link href="/help" className="hover:text-foreground">Help & Support</Link></li>
              <li><Link href="/admin" className="hover:text-foreground">Admin</Link></li>
            </ul>
          </div>
        </div>

        <div className="mt-8 rounded-xl border border-amber-200 bg-amber-50 p-4 text-xs text-amber-800 dark:border-amber-900/50 dark:bg-amber-950/40 dark:text-amber-200">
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
