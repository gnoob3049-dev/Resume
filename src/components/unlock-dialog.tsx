'use client';

import * as React from 'react';
import { Loader2, Lock, Check, ShieldCheck, Sparkles, CreditCard } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';
import { TIERS, type Tier } from '@/lib/tiers';
import { cn } from '@/lib/utils';

interface Props {
  trigger?: React.ReactNode;
  defaultTier?: Tier;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** Hide the trigger button (controlled mode). */
  bare?: boolean;
}

export function UnlockDialog({
  trigger,
  defaultTier = 'unlock',
  open: controlledOpen,
  onOpenChange,
  bare,
}: Props) {
  const [open, setOpen] = React.useState(false);
  const [tier, setTier] = React.useState<Tier>(defaultTier);
  const [email, setEmail] = React.useState('');
  const [loading, setLoading] = React.useState(false);

  const isControlled = controlledOpen !== undefined;
  const isOpen = isControlled ? controlledOpen : open;
  const handleOpenChange = (v: boolean) => {
    if (!isControlled) setOpen(v);
    onOpenChange?.(v);
  };

  async function handleCheckout() {
    const trimmed = email.trim();
    if (!trimmed || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      toast.error('Enter a valid email — your unlock link is sent there.');
      return;
    }
    setLoading(true);
    try {
      const res = await fetch('/api/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ tier, email: trimmed }),
      });
      const data = (await res.json()) as { url?: string; demo?: boolean; error?: string };
      if (!res.ok || !data.url) {
        throw new Error(data.error || 'Checkout failed');
      }
      // Demo mode: nudge that the link is also logged to the server console.
      if (data.demo) {
        toast.success('Demo checkout — redirecting to your unlock…', { duration: 2500 });
      }
      // Full-page redirect to Stripe (or the demo success route).
      window.location.href = data.url;
    } catch (e) {
      console.error(e);
      toast.error('Could not start checkout. Please try again.');
      setLoading(false);
    }
  }

  const triggerNode =
    trigger ?? (
      <Button className="gap-2 bg-emerald-600 text-white shadow-md hover:bg-emerald-700">
        <Lock className="size-4" /> Unlock for $1
      </Button>
    );

  return (
    <Dialog open={isOpen} onOpenChange={handleOpenChange}>
      {!bare && <DialogTrigger asChild>{triggerNode}</DialogTrigger>}
      <DialogContent className="max-w-lg gap-0 p-0">
        <DialogHeader className="space-y-2 border-b p-6 pb-5">
          <DialogTitle className="flex items-center gap-2 text-xl">
            <Sparkles className="size-5 text-emerald-600" />
            Unlock ATS Match
          </DialogTitle>
          <DialogDescription>
            One-time payment. Lifetime access. No subscription, no auto-renew.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-5 p-6">
          {/* Tier picker */}
          <div className="grid gap-2.5">
            {TIERS.map((t) => {
              const active = tier === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setTier(t.id)}
                  className={cn(
                    'flex items-center gap-3 rounded-xl border-2 p-3 text-left transition-all',
                    active
                      ? 'border-emerald-500 bg-emerald-50/60 dark:bg-emerald-950/30'
                      : 'border-border hover:border-emerald-300 hover:bg-muted/40'
                  )}
                >
                  <span
                    className={cn(
                      'flex size-5 shrink-0 items-center justify-center rounded-full border-2',
                      active ? 'border-emerald-500 bg-emerald-500' : 'border-muted-foreground/40'
                    )}
                  >
                    {active && <Check className="size-3 text-white" />}
                  </span>
                  <span className="flex-1">
                    <span className="flex items-center gap-2">
                      <span className="text-sm font-semibold">{t.name}</span>
                      {t.highlight && (
                        <Badge className="bg-emerald-600 text-[10px] text-white">Popular</Badge>
                      )}
                    </span>
                    <span className="block text-xs text-muted-foreground">{t.blurb}</span>
                  </span>
                  <span className="text-lg font-bold tabular-nums">{t.priceLabel}</span>
                </button>
              );
            })}
          </div>

          {/* Email */}
          <div className="space-y-1.5">
            <Label htmlFor="unlock-email" className="text-sm">
              Email for your unlock link
            </Label>
            <Input
              id="unlock-email"
              type="email"
              autoComplete="email"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !loading) void handleCheckout();
              }}
            />
            <p className="text-[11px] text-muted-foreground">
              We email a link to this address. Click it once and you're unlocked
              forever on this device.
            </p>
          </div>

          <Button
            type="button"
            size="lg"
            onClick={handleCheckout}
            disabled={loading}
            className="w-full gap-2 bg-emerald-600 text-white shadow-md hover:bg-emerald-700"
          >
            {loading ? (
              <>
                <Loader2 className="size-4 animate-spin" />
                Starting secure checkout…
              </>
            ) : (
              <>
                <CreditCard className="size-4" />
                Pay {TIERS.find((t) => t.id === tier)?.priceLabel} & unlock
              </>
            )}
          </Button>

          <div className="flex items-center justify-center gap-4 text-[11px] text-muted-foreground">
            <span className="inline-flex items-center gap-1">
              <ShieldCheck className="size-3" /> Stripe-secured
            </span>
            <span className="inline-flex items-center gap-1">
              <Check className="size-3" /> 30-day cookie
            </span>
            <span className="inline-flex items-center gap-1">
              <Check className="size-3" /> No data stored
            </span>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
