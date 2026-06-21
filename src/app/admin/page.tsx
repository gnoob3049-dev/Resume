'use client';

import * as React from 'react';
import Link from 'next/link';
import {
  ShieldCheck, Users, CreditCard, TrendingUp, Activity,
  ArrowLeft, Loader2, Database, DollarSign,
} from 'lucide-react';
import { PageShell } from '@/components/page-shell';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { cn } from '@/lib/utils';

interface Stats {
  totals: { unlocks: number; analyses: number; uniqueUsers: number; recentUnlocks: number };
  tierBreakdown: Record<string, number>;
  last7Days: { date: string; count: number }[];
  recentUnlocksList: { email: string; tier: string; createdAt: string }[];
  demoMode: boolean;
}

export default function AdminPage() {
  const [stats, setStats] = React.useState<Stats | null>(null);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);

  React.useEffect(() => {
    (async () => {
      try {
        const res = await fetch('/api/admin/stats', { cache: 'no-store' });
        if (!res.ok) throw new Error('Failed to load');
        setStats((await res.json()) as Stats);
      } catch {
        setError('Could not load stats.');
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const maxDay = Math.max(1, ...(stats?.last7Days.map((d) => d.count) || [1]));

  return (
    <PageShell>
      <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-10">
        {/* Header */}
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="flex size-10 items-center justify-center rounded-xl bg-emerald-600 text-white shadow-sm">
              <ShieldCheck className="size-5" />
            </span>
            <div>
              <h1 className="text-xl font-bold tracking-tight">Admin Dashboard</h1>
              <p className="text-sm text-muted-foreground">Usage & revenue overview</p>
            </div>
          </div>
          <Button asChild variant="ghost" size="sm" className="gap-1.5">
            <Link href="/">
              <ArrowLeft className="size-4" /> Back to app
            </Link>
          </Button>
        </div>

        {stats?.demoMode && (
          <div className="mb-6 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800 dark:border-amber-900/50 dark:bg-amber-950/30 dark:text-amber-200">
            <strong className="font-semibold">Demo mode:</strong> ADMIN_TOKEN is not set.
            In production, set <code className="rounded bg-amber-100 px-1 dark:bg-amber-900/50">ADMIN_TOKEN</code> env var to gate this dashboard.
          </div>
        )}

        {loading ? (
          <div className="flex min-h-[40vh] items-center justify-center">
            <Loader2 className="size-8 animate-spin text-emerald-600" />
          </div>
        ) : error ? (
          <Card className="border-red-200">
            <CardContent className="p-8 text-center text-red-600">{error}</CardContent>
          </Card>
        ) : stats ? (
          <>
            {/* Stat cards */}
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <StatCard
                icon={<CreditCard className="size-5" />}
                label="Total unlocks"
                value={stats.totals.unlocks}
                accent="emerald"
                sub={`${stats.totals.recentUnlocks} in last 7 days`}
              />
              <StatCard
                icon={<Activity className="size-5" />}
                label="Total analyses"
                value={stats.totals.analyses}
                accent="teal"
                sub="All-time runs"
              />
              <StatCard
                icon={<Users className="size-5" />}
                label="Unique users"
                value={stats.totals.uniqueUsers}
                accent="cyan"
                sub="Cookies + emails"
              />
              <StatCard
                icon={<DollarSign className="size-5" />}
                label="Est. revenue"
                value={`$${revenueFor(stats.tierBreakdown)}`}
                accent="emerald"
                sub="unlock=$1, supporter=$5, pro=$10"
              />
            </div>

            <div className="mt-6 grid gap-4 lg:grid-cols-2">
              {/* 7-day analyses chart */}
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="flex items-center gap-2 text-base">
                    <TrendingUp className="size-4 text-emerald-600" />
                    Analyses — last 7 days
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex h-40 items-end gap-2">
                    {stats.last7Days.map((d) => {
                      const h = (d.count / maxDay) * 100;
                      const dayLabel = new Date(d.date).toLocaleDateString('en', { weekday: 'short' });
                      return (
                        <div key={d.date} className="flex flex-1 flex-col items-center gap-1.5">
                          <span className="text-[11px] font-semibold tabular-nums text-muted-foreground">
                            {d.count}
                          </span>
                          <div className="flex w-full flex-1 items-end">
                            <div
                              className="w-full rounded-t-md bg-gradient-to-t from-emerald-500 to-teal-400 transition-all duration-500"
                              style={{ height: `${Math.max(2, h)}%` }}
                            />
                          </div>
                          <span className="text-[10px] text-muted-foreground">{dayLabel}</span>
                        </div>
                      );
                    })}
                  </div>
                </CardContent>
              </Card>

              {/* Tier breakdown */}
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="flex items-center gap-2 text-base">
                    <Database className="size-4 text-emerald-600" />
                    Unlock tier breakdown
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  {Object.entries(stats.tierBreakdown).map(([tier, count]) => {
                    const pct = stats.totals.unlocks > 0 ? (count / stats.totals.unlocks) * 100 : 0;
                    const price = tier === 'unlock' ? '$1' : tier === 'supporter' ? '$5' : '$10';
                    return (
                      <div key={tier}>
                        <div className="mb-1 flex items-center justify-between text-sm">
                          <span className="flex items-center gap-2">
                            <Badge
                              className={cn(
                                tier === 'unlock' && 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300',
                                tier === 'supporter' && 'bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300',
                                tier === 'pro' && 'bg-violet-100 text-violet-700 dark:bg-violet-950 dark:text-violet-300'
                              )}
                            >
                              {tier} · {price}
                            </Badge>
                          </span>
                          <span className="tabular-nums font-semibold">{count}</span>
                        </div>
                        <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
                          <div
                            className={cn(
                              'h-full rounded-full transition-all duration-700',
                              tier === 'unlock' && 'bg-emerald-500',
                              tier === 'supporter' && 'bg-amber-500',
                              tier === 'pro' && 'bg-violet-500'
                            )}
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                  {Object.keys(stats.tierBreakdown).length === 0 && (
                    <p className="py-8 text-center text-sm text-muted-foreground">
                      No unlocks yet.
                    </p>
                  )}
                </CardContent>
              </Card>
            </div>

            {/* Recent unlocks table */}
            <Card className="mt-6">
              <CardHeader className="pb-3">
                <CardTitle className="text-base">Recent unlocks</CardTitle>
              </CardHeader>
              <CardContent className="pt-0">
                {stats.recentUnlocksList.length === 0 ? (
                  <p className="py-8 text-center text-sm text-muted-foreground">
                    No unlocks yet.
                  </p>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="border-b text-left text-xs uppercase tracking-wide text-muted-foreground">
                          <th className="pb-2 pr-4 font-medium">Email</th>
                          <th className="pb-2 pr-4 font-medium">Tier</th>
                          <th className="pb-2 font-medium">Date</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y">
                        {stats.recentUnlocksList.map((u, i) => (
                          <tr key={i} className="hover:bg-muted/30">
                            <td className="py-2.5 pr-4 font-mono text-xs">{maskEmail(u.email)}</td>
                            <td className="py-2.5 pr-4">
                              <Badge
                                className={cn(
                                  u.tier === 'unlock' && 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300',
                                  u.tier === 'supporter' && 'bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300',
                                  u.tier === 'pro' && 'bg-violet-100 text-violet-700 dark:bg-violet-950 dark:text-violet-300'
                                )}
                              >
                                {u.tier}
                              </Badge>
                            </td>
                            <td className="py-2.5 text-muted-foreground">
                              {new Date(u.createdAt).toLocaleString()}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </CardContent>
            </Card>

            <Separator className="my-6" />
            <p className="text-center text-xs text-muted-foreground">
              ATS Match admin · data stored locally in SQLite (production: Supabase Postgres)
            </p>
          </>
        ) : null}
      </div>
    </PageShell>
  );
}

function revenueFor(tiers: Record<string, number>): number {
  const prices: Record<string, number> = { unlock: 1, supporter: 5, pro: 10 };
  return Object.entries(tiers).reduce((sum, [tier, count]) => sum + (prices[tier] || 0) * count, 0);
}

function maskEmail(email: string): string {
  const [name, domain] = email.split('@');
  if (!domain) return email;
  const maskedName = name.length > 2 ? name[0] + '•'.repeat(Math.max(1, name.length - 2)) + name[name.length - 1] : name;
  return `${maskedName}@${domain}`;
}

const ACCENT = {
  emerald: 'bg-emerald-600 shadow-emerald-600/20',
  teal: 'bg-teal-600 shadow-teal-600/20',
  cyan: 'bg-cyan-600 shadow-cyan-600/20',
} as const;

function StatCard({
  icon,
  label,
  value,
  accent,
  sub,
}: {
  icon: React.ReactNode;
  label: string;
  value: number | string;
  accent: keyof typeof ACCENT;
  sub: string;
}) {
  return (
    <Card className="p-5">
      <div className="flex items-start justify-between">
        <span className={cn('flex size-10 items-center justify-center rounded-xl text-white shadow-lg', ACCENT[accent])}>
          {icon}
        </span>
      </div>
      <div className="mt-3 text-2xl font-bold tabular-nums">{value}</div>
      <div className="text-sm font-medium text-muted-foreground">{label}</div>
      <div className="mt-1 text-[11px] text-muted-foreground/70">{sub}</div>
    </Card>
  );
}
