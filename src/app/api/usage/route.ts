import { NextResponse } from 'next/server';
import { z } from 'zod';
import { incrementUsage, getUsage } from '@/lib/usage';
import { findUnlock } from '@/lib/unlock';

export const runtime = 'nodejs';

const Body = z
  .object({
    anonymous_cookie: z.string().max(120).optional().nullable(),
    email: z.string().email().max(254).optional().nullable(),
    action: z.enum(['increment', 'check']).default('increment'),
    unlock_key: z.string().max(120).optional().nullable(),
  })
  .refine(
    (d) => d.anonymous_cookie || d.email,
    { message: 'anonymous_cookie or email is required' }
  );

/**
 * POST /api/usage — track free-tier daily usage (1 analysis/day).
 * Paid users (valid unlock_key) bypass the block: we still record the count but
 * always return blocked=false so the client can proceed.
 */
export async function POST(req: Request) {
  let parsed;
  try {
    parsed = Body.parse(await req.json());
  } catch (e) {
    const err = e as z.ZodError;
    return NextResponse.json(
      { error: 'Invalid request', code: 'INVALID_INPUT', details: err.flatten() },
      { status: 400 }
    );
  }

  // Paid bypass: if a valid unlock key is supplied, never block.
  let paid = false;
  if (parsed.unlock_key) {
    const rec = await findUnlock(parsed.unlock_key);
    paid = !!rec;
  }

  const base = {
    anonymousCookie: parsed.anonymous_cookie ?? null,
    email: parsed.email ?? null,
  };

  const result =
    parsed.action === 'increment' && !paid
      ? await incrementUsage(base)
      : await getUsage(base);

  return NextResponse.json({
    count: result.count,
    limit: result.limit,
    remaining: paid ? Infinity : result.remaining,
    blocked: paid ? false : result.blocked,
    paid,
  });
}
