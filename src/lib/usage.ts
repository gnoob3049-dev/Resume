import { db } from '@/lib/db';
import { FREE_DAILY_LIMIT } from '@/lib/tiers';

function today(): string {
  // YYYY-MM-DD in UTC — consistent across the server.
  return new Date().toISOString().slice(0, 10);
}

export interface UsageResult {
  count: number;
  limit: number;
  remaining: number;
  blocked: boolean;
}

/**
 * Increment (and lazily create) today's usage row for the given identity.
 * Anonymous users are rate-limited; paid users bypass this entirely on the
 * client, but we still record the count for analytics.
 */
export async function incrementUsage(opts: {
  anonymousCookie?: string | null;
  email?: string | null;
}): Promise<UsageResult> {
  const date = today();
  const anon = opts.anonymousCookie?.trim() || null;
  const email = opts.email?.trim().toLowerCase() || null;

  if (!anon && !email) {
    return { count: 0, limit: FREE_DAILY_LIMIT, remaining: FREE_DAILY_LIMIT, blocked: false };
  }

  // Upsert by the appropriate unique key.
  if (email) {
    const row = await db.dailyUsage.upsert({
      where: { email_date: { email, date } },
      update: { count: { increment: 1 } },
      create: { email, date, count: 1 },
    });
    return {
      count: row.count,
      limit: FREE_DAILY_LIMIT,
      remaining: Math.max(0, FREE_DAILY_LIMIT - row.count),
      blocked: row.count > FREE_DAILY_LIMIT,
    };
  }

  const row = await db.dailyUsage.upsert({
    where: { anonymousCookie_date: { anonymousCookie: anon!, date } },
    update: { count: { increment: 1 } },
    create: { anonymousCookie: anon!, date, count: 1 },
  });
  return {
    count: row.count,
    limit: FREE_DAILY_LIMIT,
    remaining: Math.max(0, FREE_DAILY_LIMIT - row.count),
    blocked: row.count > FREE_DAILY_LIMIT,
  };
}

/** Read today's count without incrementing — used to show remaining analyses. */
export async function getUsage(opts: {
  anonymousCookie?: string | null;
  email?: string | null;
}): Promise<UsageResult> {
  const date = today();
  const anon = opts.anonymousCookie?.trim() || null;
  const email = opts.email?.trim().toLowerCase() || null;

  let count = 0;
  if (email) {
    const row = await db.dailyUsage.findUnique({ where: { email_date: { email, date } } });
    count = row?.count ?? 0;
  } else if (anon) {
    const row = await db.dailyUsage.findUnique({
      where: { anonymousCookie_date: { anonymousCookie: anon, date } },
    });
    count = row?.count ?? 0;
  }

  return {
    count,
    limit: FREE_DAILY_LIMIT,
    remaining: Math.max(0, FREE_DAILY_LIMIT - count),
    blocked: count >= FREE_DAILY_LIMIT,
  };
}
