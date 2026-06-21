import { db } from '@/lib/db';

export const UNLOCK_COOKIE = 'ats_unlock_key';
export const UNLOCK_COOKIE_MAX_AGE = 60 * 60 * 24 * 30; // 30 days

export type UnlockTier = 'unlock' | 'supporter' | 'pro';

export interface UnlockRecord {
  id: string;
  email: string;
  tier: UnlockTier;
  unlockKey: string;
  stripeSessionId: string | null;
  createdAt: Date;
}

/** Generate a fresh unlock key (URL-safe UUID v4). */
export function generateUnlockKey(): string {
  return crypto.randomUUID();
}

/** Create an unlock record. Used by the webhook and the demo checkout path. */
export async function createUnlock(opts: {
  email: string;
  tier: UnlockTier;
  stripeSessionId?: string | null;
  unlockKey?: string;
}): Promise<UnlockRecord> {
  const unlockKey = opts.unlockKey ?? generateUnlockKey();
  const created = await db.unlock.create({
    data: {
      email: opts.email,
      tier: opts.tier,
      stripeSessionId: opts.stripeSessionId ?? null,
      unlockKey,
    },
  });
  return {
    id: created.id,
    email: created.email,
    tier: created.tier as UnlockTier,
    unlockKey: created.unlockKey,
    stripeSessionId: created.stripeSessionId,
    createdAt: created.createdAt,
  };
}

/** Look up an unlock by its key. Returns null when invalid. */
export async function findUnlock(key: string): Promise<UnlockRecord | null> {
  const row = await db.unlock.findUnique({ where: { unlockKey: key } });
  if (!row) return null;
  return {
    id: row.id,
    email: row.email,
    tier: row.tier as UnlockTier,
    unlockKey: row.unlockKey,
    stripeSessionId: row.stripeSessionId,
    createdAt: row.createdAt,
  };
}
