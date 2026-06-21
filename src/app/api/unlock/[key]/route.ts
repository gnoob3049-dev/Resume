import { NextResponse } from 'next/server';
import { findUnlock } from '@/lib/unlock';

export const runtime = 'nodejs';

/**
 * GET /api/unlock/[key] — verify an unlock key.
 * Returns { valid: boolean, tier: 'unlock'|'supporter'|'pro'|null }.
 * Anyone holding the key may read this single row (see RLS policy).
 */
export async function GET(
  _req: Request,
  { params }: { params: Promise<{ key: string }> }
) {
  const { key } = await params;
  if (!key || key.length < 8) {
    return NextResponse.json({ valid: false, tier: null });
  }
  const record = await findUnlock(key);
  if (!record) {
    return NextResponse.json({ valid: false, tier: null });
  }
  return NextResponse.json({ valid: true, tier: record.tier });
}
