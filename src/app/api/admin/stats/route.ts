import { NextResponse } from 'next/server';
import { db } from '@/lib/db';

export const runtime = 'nodejs';

/**
 * GET /api/admin/stats — aggregate usage + unlock statistics.
 *
 * SECURITY: In production this MUST be gated behind an admin secret. We use a
 * simple bearer token (ADMIN_TOKEN env var). In demo mode (no token set) the
 * route returns the stats so the dashboard is viewable.
 */
export async function GET(req: Request) {
  // Token check (skip in demo mode when ADMIN_TOKEN is unset).
  const token = process.env.ADMIN_TOKEN;
  if (token) {
    const auth = req.headers.get('authorization') || '';
    const provided = auth.replace(/^Bearer\s+/i, '');
    if (provided !== token) {
      return NextResponse.json(
        { error: 'Unauthorized', code: 'UNAUTHORIZED' },
        { status: 401 }
      );
    }
  }

  try {
    // Total unlocks + breakdown by tier.
    const unlocks = await db.unlock.findMany({
      select: { tier: true, createdAt: true, email: true },
      orderBy: { createdAt: 'desc' },
    });
    const tierCounts: Record<string, number> = {};
    for (const u of unlocks) {
      tierCounts[u.tier] = (tierCounts[u.tier] || 0) + 1;
    }

    // Unlocks in the last 7 days (for the sparkline).
    const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
    const recentUnlocks = unlocks.filter((u) => u.createdAt >= sevenDaysAgo).length;

    // Daily usage — total analyses + last 7 days breakdown.
    const allUsage = await db.dailyUsage.findMany({
      select: { date: true, count: true, anonymousCookie: true, email: true },
    });
    const totalAnalyses = allUsage.reduce((sum, u) => sum + u.count, 0);

    // Last 7 days breakdown (date → count).
    const last7: Record<string, number> = {};
    for (let i = 6; i >= 0; i--) {
      const d = new Date(Date.now() - i * 24 * 60 * 60 * 1000);
      const key = d.toISOString().slice(0, 10);
      last7[key] = 0;
    }
    for (const u of allUsage) {
      if (u.date in last7) last7[u.date] += u.count;
    }

    // Unique users (by cookie or email).
    const uniqueCookies = new Set(
      allUsage.filter((u) => u.anonymousCookie).map((u) => u.anonymousCookie)
    ).size;
    const uniqueEmails = new Set(
      allUsage.filter((u) => u.email).map((u) => u.email)
    ).size;
    const uniqueUsers = uniqueCookies + uniqueEmails;

    return NextResponse.json({
      totals: {
        unlocks: unlocks.length,
        analyses: totalAnalyses,
        uniqueUsers,
        recentUnlocks,
      },
      tierBreakdown: tierCounts,
      last7Days: Object.entries(last7).map(([date, count]) => ({ date, count })),
      recentUnlocksList: unlocks.slice(0, 10).map((u) => ({
        email: u.email,
        tier: u.tier,
        createdAt: u.createdAt,
      })),
      demoMode: !token,
    });
  } catch (e) {
    console.error('[admin/stats] error:', e);
    return NextResponse.json(
      { error: 'Could not fetch stats', code: 'STATS_ERROR' },
      { status: 500 }
    );
  }
}
