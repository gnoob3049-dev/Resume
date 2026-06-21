import { NextResponse } from 'next/server';
import { getStripe, isStripeLive } from '@/lib/stripe';
import { createUnlock } from '@/lib/unlock';
import { sendUnlockEmail } from '@/lib/resend';

export const runtime = 'nodejs';

/**
 * Stripe webhook. Verifies the signature, then on checkout.session.completed
 * reads the email + tier from session metadata, inserts an `unlocks` row, and
 * emails the unlock link via Resend.
 *
 * In demo mode (no STRIPE_SECRET_KEY) this route is never called — the checkout
 * route creates the unlock directly. It still exists and is correct for live.
 */
export async function POST(req: Request) {
  if (!isStripeLive()) {
    return NextResponse.json(
      { error: 'Webhook not configured (demo mode)', code: 'DEMO_MODE' },
      { status: 501 }
    );
  }

  const stripe = getStripe()!;
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  const sig = req.headers.get('stripe-signature');
  const rawBody = Buffer.from(await req.arrayBuffer());

  let event;
  try {
    event = stripe.webhooks.constructEvent(rawBody, sig ?? '', secret ?? '');
  } catch (e) {
    console.error('[webhook] signature verification failed:', e);
    return NextResponse.json(
      { error: 'Invalid signature', code: 'INVALID_SIGNATURE' },
      { status: 400 }
    );
  }

  if (event.type === 'checkout.session.completed') {
    const session = event.data.object as {
      metadata?: { email?: string; tier?: string };
      id: string;
    };
    const email = session.metadata?.email;
    const tier = session.metadata?.tier as 'unlock' | 'supporter' | 'pro' | undefined;

    if (!email || !tier) {
      console.error('[webhook] missing metadata', session.metadata);
      return NextResponse.json(
        { error: 'Missing metadata', code: 'MISSING_METADATA' },
        { status: 400 }
      );
    }

    const record = await createUnlock({
      email,
      tier,
      stripeSessionId: session.id,
    });
    await sendUnlockEmail({ to: email, unlockKey: record.unlockKey, tier });
  }

  return NextResponse.json({ received: true });
}
