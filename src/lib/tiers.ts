/**
 * Pricing tiers. The $1 lifetime "unlock" is the headline offer; supporter and
 * pro are optional higher tiers. Price IDs are read from env in production.
 */
export type Tier = 'unlock' | 'supporter' | 'pro';

export interface TierConfig {
  id: Tier;
  name: string;
  price: number;
  priceLabel: string;
  blurb: string;
  features: string[];
  priceEnvVar: string;
  highlight?: boolean;
}

export const TIERS: TierConfig[] = [
  {
    id: 'unlock',
    name: 'Lifetime Unlock',
    price: 1,
    priceLabel: '$1',
    blurb: 'One-time. Yours forever. No subscription.',
    features: [
      'Unlimited analyses',
      'All missing keywords revealed',
      'Keyword frequency counts',
      'Keyword density heatmap',
      'Clean PDF export (no watermark)',
    ],
    priceEnvVar: 'STRIPE_PRICE_UNLOCK',
    highlight: true,
  },
  {
    id: 'supporter',
    name: 'Supporter',
    price: 5,
    priceLabel: '$5',
    blurb: 'Same features — for people who want to keep us ad-free.',
    features: [
      'Everything in Lifetime Unlock',
      'Help us stay independent',
      'Early access to new features',
      'A heartfelt thank-you email',
    ],
    priceEnvVar: 'STRIPE_PRICE_SUPPORTER',
  },
  {
    id: 'pro',
    name: 'Pro',
    price: 10,
    priceLabel: '$10',
    blurb: 'For career coaches & power users managing many resumes.',
    features: [
      'Everything in Supporter',
      'Priority email support',
      'Bulk-friendly usage',
      'Your name on our supporters wall',
    ],
    priceEnvVar: 'STRIPE_PRICE_PRO',
  },
];

export const FREE_DAILY_LIMIT = 1;
export const FREE_VISIBLE_MISSING = 5;

export function getTier(id: string): TierConfig | undefined {
  return TIERS.find((t) => t.id === id);
}
