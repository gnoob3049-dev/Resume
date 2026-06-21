'use client';

import { Check, X, Sparkles } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { UnlockDialog } from '@/components/unlock-dialog';
import { TIERS } from '@/lib/tiers';
import { cn } from '@/lib/utils';

const COMPETITORS = [
  {
    name: 'ATS Match',
    price: '$1',
    period: 'lifetime',
    highlight: true,
    features: { unlimited: true, allKeywords: true, heatmap: true, pdfExport: 'clean', ai: false },
  },
  {
    name: 'Jobscan',
    price: '$49',
    period: '/month',
    highlight: false,
    features: { unlimited: true, allKeywords: true, heatmap: false, pdfExport: 'clean', ai: true },
  },
  {
    name: 'Teal',
    price: '$29',
    period: '/month',
    highlight: false,
    features: { unlimited: true, allKeywords: true, heatmap: false, pdfExport: 'clean', ai: true },
  },
  {
    name: 'Rezi',
    price: '$29',
    period: '/month',
    highlight: false,
    features: { unlimited: true, allKeywords: true, heatmap: false, pdfExport: 'clean', ai: true },
  },
];

export function PricingSection() {
  return (
    <section id="pricing" className="scroll-mt-20">
      <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20">
        <div className="mx-auto max-w-2xl text-center">
          <Badge className="mb-4 bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300">
            Why $1?
          </Badge>
          <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
            The same answer, minus the{' '}
            <span className="text-emerald-600">$360/year</span> subscription.
          </h2>
          <p className="mt-4 text-muted-foreground">
            ATS keyword matching isn't magic — it's counting words. Incumbents
            wrap that in a $29–$49/month subscription and bolt on “AI” that
            recruiters openly call generic. We skipped the AI, kept the honest
            score, and charge a dollar once.
          </p>
        </div>

        {/* Competitor comparison */}
        <Card className="mt-10 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] text-sm">
              <thead>
                <tr className="border-b bg-muted/40">
                  <th className="p-4 text-left font-semibold">Feature</th>
                  {COMPETITORS.map((c) => (
                    <th
                      key={c.name}
                      className={cn(
                        'p-4 text-center align-bottom',
                        c.highlight && 'bg-emerald-50/60 dark:bg-emerald-950/30'
                      )}
                    >
                      <div className="flex flex-col items-center gap-1">
                        <span className="font-bold">{c.name}</span>
                        <span className="text-lg font-bold tabular-nums">
                          {c.price}
                          <span className="text-xs font-normal text-muted-foreground">
                            {' '}
                            {c.period}
                          </span>
                        </span>
                        {c.highlight && (
                          <Badge className="mt-1 bg-emerald-600 text-[10px] text-white">
                            Best value
                          </Badge>
                        )}
                      </div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y">
                <Row label="Unlimited analyses" cells={COMPETITORS.map((c) => c.features.unlimited ? 'yes' : 'no')} />
                <Row label="All missing keywords revealed" cells={COMPETITORS.map((c) => c.features.allKeywords ? 'yes' : 'no')} />
                <Row label="Keyword density heatmap" cells={COMPETITORS.map((c) => c.features.heatmap ? 'yes' : 'no')} />
                <Row label="Clean PDF export" cells={COMPETITORS.map((c) => (c.features.pdfExport === 'clean' ? 'yes' : 'no'))} />
                <Row label="No 'AI' rewriting fluff" cells={COMPETITORS.map((c) => (c.features.ai ? 'no' : 'yes'))} />
                <Row label="Resume text stays in your browser" cells={COMPETITORS.map(() => 'yes')} highlightCol />
              </tbody>
            </table>
          </div>
        </Card>

        {/* Tier cards */}
        <div className="mt-12 grid gap-5 md:grid-cols-3">
          {TIERS.map((t) => (
            <Card
              key={t.id}
              className={cn(
                'relative flex flex-col p-6',
                t.highlight && 'border-emerald-400 shadow-lg shadow-emerald-500/10 ring-1 ring-emerald-400/40'
              )}
            >
              {t.highlight && (
                <span className="absolute -top-3 left-1/2 -translate-x-1/2">
                  <Badge className="bg-emerald-600 text-white shadow">Most popular</Badge>
                </span>
              )}
              <div className="mb-1 flex items-baseline gap-1">
                <span className="text-3xl font-bold tracking-tight">{t.priceLabel}</span>
                <span className="text-sm text-muted-foreground">one-time</span>
              </div>
              <h3 className="text-base font-semibold">{t.name}</h3>
              <p className="mt-1 text-sm text-muted-foreground">{t.blurb}</p>
              <ul className="mt-4 flex-1 space-y-2 text-sm">
                {t.features.map((f) => (
                  <li key={f} className="flex items-start gap-2">
                    <Check className="mt-0.5 size-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                    <span>{f}</span>
                  </li>
                ))}
              </ul>
              <div className="mt-6">
                <UnlockDialog
                  defaultTier={t.id}
                  trigger={
                    <button
                      className={cn(
                        'w-full rounded-md px-4 py-2.5 text-sm font-semibold transition-colors',
                        t.highlight
                          ? 'bg-emerald-600 text-white hover:bg-emerald-700'
                          : 'border border-border bg-background hover:bg-accent'
                      )}
                    >
                      {t.id === 'unlock' ? (
                        <span className="inline-flex items-center gap-1.5">
                          <Sparkles className="size-4" /> Get {t.name}
                        </span>
                      ) : (
                        <>Choose {t.name}</>
                      )}
                    </button>
                  }
                />
              </div>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}

function Row({
  label,
  cells,
  highlightCol,
}: {
  label: string;
  cells: ('yes' | 'no')[];
  highlightCol?: boolean;
}) {
  return (
    <tr className="hover:bg-muted/20">
      <td className="p-4 font-medium">{label}</td>
      {cells.map((v, i) => (
        <td
          key={i}
          className={cn(
            'p-4 text-center',
            highlightCol && i === 0 && 'bg-emerald-50/60 dark:bg-emerald-950/30'
          )}
        >
          {v === 'yes' ? (
            <Check className="mx-auto size-4 text-emerald-600 dark:text-emerald-400" />
          ) : (
            <X className="mx-auto size-4 text-muted-foreground/50" />
          )}
        </td>
      ))}
    </tr>
  );
}
