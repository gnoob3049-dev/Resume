import Stripe from 'stripe';

/**
 * Stripe is initialised lazily. When STRIPE_SECRET_KEY is absent the app runs
 * in DEMO MODE: /api/checkout generates an unlock key directly and redirects to
 * /u/[key], so the full purchase → unlock flow is testable without a Stripe
 * account. Set the key in production to go live.
 */
let _stripe: Stripe | null = null;

export function getStripe(): Stripe | null {
  if (_stripe) return _stripe;
  const key = process.env.STRIPE_SECRET_KEY;
  if (!key) return null;
  _stripe = new Stripe(key, {
    apiVersion: '2025-08-27.basil' as Stripe.LatestApiVersion,
    typescript: true,
  });
  return _stripe;
}

export function isStripeLive(): boolean {
  return !!process.env.STRIPE_SECRET_KEY;
}

export function priceIdFor(tier: 'unlock' | 'supporter' | 'pro'): string | null {
  const map: Record<string, string | undefined> = {
    unlock: process.env.STRIPE_PRICE_UNLOCK,
    supporter: process.env.STRIPE_PRICE_SUPPORTER,
    pro: process.env.STRIPE_PRICE_PRO,
  };
  return map[tier] ?? null;
}
