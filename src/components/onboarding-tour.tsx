'use client';

import * as React from 'react';
import { X, ChevronRight, ChevronLeft, Sparkles, Check } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

interface TourStep {
  title: string;
  body: string;
  icon: React.ReactNode;
  highlight?: string; // CSS selector for element to highlight (optional)
}

const STEPS: TourStep[] = [
  {
    title: 'Paste your resume & a job description',
    body: 'Drop your resume text (or upload a PDF) on the left, and paste the full job description on the right. Both stay in your browser — nothing is sent to a server.',
    icon: <PasteIcon />,
  },
  {
    title: 'See your live score as you type',
    body: 'A mini ATS score appears the moment you have enough text. It updates in real-time so you know your score before committing to a full analysis.',
    icon: <GaugeIcon />,
  },
  {
    title: 'Get a transparent 0–100 score',
    body: 'The full report shows your ATS score, every keyword found (with line + section locations), and every keyword missing — with placement suggestions.',
    icon: <TargetIcon />,
  },
  {
    title: 'Edit & re-score in real time',
    body: 'On the result page, edit your resume directly and watch the score update live. Add missing keywords and see your score climb instantly.',
    icon: <EditIcon />,
  },
  {
    title: 'Compare multiple jobs at once',
    body: 'Use the Compare page to test your resume against up to 5 job descriptions and see which one you match best — perfect for prioritizing applications.',
    icon: <CompareIcon />,
  },
  {
    title: 'Unlock everything for $1',
    body: 'Free: 1 analysis/day, top 5 missing keywords. For $1 lifetime: unlimited analyses, all keywords, density heatmap, clean PDF export, and more.',
    icon: <Sparkles className="size-5" />,
  },
];

const STORAGE_KEY = 'ats-onboarding-seen';

/**
 * OnboardingTour — a first-time user walkthrough that explains the app's key
 * features. Shows once per device (tracked in localStorage). Users can replay
 * it anytime via the "Take the tour" link in the footer or help page.
 */
export function OnboardingTour() {
  const [open, setOpen] = React.useState(false);
  const [step, setStep] = React.useState(0);

  // Check if this is a first-time visitor.
  React.useEffect(() => {
    try {
      const seen = localStorage.getItem(STORAGE_KEY);
      if (!seen) {
        // Small delay so the page renders first.
        const timer = setTimeout(() => setOpen(true), 800);
        return () => clearTimeout(timer);
      }
    } catch {
      // localStorage might be unavailable — skip the tour.
    }
  }, []);

  // Listen for a custom event to replay the tour.
  React.useEffect(() => {
    const handler = () => {
      setStep(0);
      setOpen(true);
    };
    window.addEventListener('ats-start-tour', handler);
    return () => window.removeEventListener('ats-start-tour', handler);
  }, []);

  function close() {
    setOpen(false);
    try {
      localStorage.setItem(STORAGE_KEY, '1');
    } catch {
      // ignore
    }
  }

  function next() {
    if (step < STEPS.length - 1) {
      setStep(step + 1);
    } else {
      close();
    }
  }

  function prev() {
    if (step > 0) setStep(step - 1);
  }

  function skip() {
    close();
  }

  if (!open) return null;

  const s = STEPS[step];
  const isLast = step === STEPS.length - 1;

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/60 p-4 animate-in fade-in duration-200">
      <div className="relative w-full max-w-md rounded-2xl border bg-card p-6 shadow-2xl animate-in zoom-in-95 slide-in-from-bottom-4 duration-300">
        {/* Close */}
        <button
          onClick={skip}
          className="absolute right-4 top-4 text-muted-foreground transition-colors hover:text-foreground"
          aria-label="Skip tour"
        >
          <X className="size-5" />
        </button>

        {/* Step indicator */}
        <div className="mb-4 flex items-center gap-1.5">
          {STEPS.map((_, i) => (
            <span
              key={i}
              className={cn(
                'h-1.5 rounded-full transition-all duration-300',
                i === step ? 'w-6 bg-emerald-600' : i < step ? 'w-1.5 bg-emerald-400' : 'w-1.5 bg-muted'
              )}
            />
          ))}
          <span className="ml-auto text-xs tabular-nums text-muted-foreground">
            {step + 1} / {STEPS.length}
          </span>
        </div>

        {/* Icon */}
        <div className="mb-4 flex size-14 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-500 text-white shadow-lg shadow-emerald-500/20">
          {s.icon}
        </div>

        {/* Content */}
        <h2 className="text-lg font-bold tracking-tight">{s.title}</h2>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{s.body}</p>

        {/* Actions */}
        <div className="mt-6 flex items-center justify-between">
          <button
            onClick={skip}
            className="text-xs text-muted-foreground transition-colors hover:text-foreground"
          >
            Skip tour
          </button>
          <div className="flex items-center gap-2">
            {step > 0 && (
              <Button variant="ghost" size="sm" onClick={prev} className="gap-1">
                <ChevronLeft className="size-4" />
                Back
              </Button>
            )}
            <Button
              size="sm"
              onClick={next}
              className="gap-1 bg-emerald-600 text-white hover:bg-emerald-700"
            >
              {isLast ? (
                <>
                  <Check className="size-4" />
                  Got it!
                </>
              ) : (
                <>
                  Next
                  <ChevronRight className="size-4" />
                </>
              )}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}

// --- Icons ---
function PasteIcon() {
  return (
    <svg className="size-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2" />
      <rect x="8" y="2" width="8" height="4" rx="1" ry="1" />
    </svg>
  );
}
function GaugeIcon() {
  return (
    <svg className="size-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 14l4-4" />
      <path d="M3.34 19a10 10 0 1 1 17.32 0" />
    </svg>
  );
}
function TargetIcon() {
  return (
    <svg className="size-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10" />
      <circle cx="12" cy="12" r="6" />
      <circle cx="12" cy="12" r="2" />
    </svg>
  );
}
function EditIcon() {
  return (
    <svg className="size-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z" />
    </svg>
  );
}
function CompareIcon() {
  return (
    <svg className="size-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M16 3h5v5" />
      <path d="M8 3H3v5" />
      <path d="M3 16v5h5" />
      <path d="M16 21h5v-5" />
      <path d="M21 3 14 10" />
      <path d="M3 21 10 14" />
    </svg>
  );
}
