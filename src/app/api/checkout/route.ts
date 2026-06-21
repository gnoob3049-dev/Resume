import { NextResponse } from 'next/server';
import { z } from 'zod';
import { getStripe, isStripeLive, priceIdFor } from '@/lib/stripe';
import { createUnlock } from '@/lib/unlock';
import { sendUnlockEmail } from '@/lib/resend';
import { getTier } from '@/lib/tiers';

export const runtime = 'nodejs';

const Body = z.object({
  tier: z.enum(['unlock', 'supporter', 'pro']),
  email: z.string().email().max(254),
});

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

  const { tier, email } = parsed;
  const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';
  const tierCfg = getTier(tier);
  if (!tierCfg) {
    return NextResponse.json(
      { error: 'Unknown tier', code: 'UNKNOWN_TIER' },
      { status: 400 }
    );
  }

  // -----------------------------------------------------------------------
  // DEMO MODE (no STRIPE_SECRET_KEY): create the unlock directly and redirect
  // to /success?key=... so the full flow is testable. The unlock email link is
  // logged to the server console.
  // -----------------------------------------------------------------------
  if (!isStripeLive()) {
    const record = await createUnlock({ email, tier });
    await sendUnlockEmail({ to: email, unlockKey: record.unlockKey, tier });
    return NextResponse.json({
      url: `${appUrl}/success?key=${record.unlockKey}&demo=1`,
      demo: true,
    });
  }

  // -----------------------------------------------------------------------
  // LIVE MODE
  // -----------------------------------------------------------------------
  const stripe = getStripe()!;
  const priceId = priceIdFor(tier);
  if (!priceId) {
    return NextResponse.json(
      { error: `Missing price ID for tier "${tier}"`, code: 'MISSING_PRICE' },
      { status: 500 }
    );
  }

  try {
    const session = await stripe.checkout.sessions.create({
      mode: 'payment',
      payment_method_types: ['card'],
      line_items: [{ price: priceId, quantity: 1 }],
      success_url: `${appUrl}/success`,
      cancel_url: `${appUrl}/?canceled=1`,
      customer_email: email,
      metadata: { email, tier, product: 'ats-match-lifetime' },
    });
    return NextResponse.json({ url: session.url, demo: false });
  } catch (e) {
    console.error('[checkout] stripe error:', e);
    return NextResponse.json(
      { error: 'Could not start checkout', code: 'STRIPE_ERROR' },
      { status: 502 }
    );
  }
}
