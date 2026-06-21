'use client';

import * as React from 'react';
import { Share2, Check, Copy } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';
import type { ScoreResult } from '@/lib/keywords';

interface Props {
  result: ScoreResult;
}

/**
 * Share button — encodes the analysis result into a compressed URL hash so
 * users can share a read-only snapshot. The data never touches a server;
 * it's decoded client-side on the /result page.
 */
export function ShareButton({ result }: Props) {
  const [copied, setCopied] = React.useState(false);

  function handleShare() {
    try {
      // Encode the result as base64 in the URL hash. For a typical 30-keyword
      // result the payload is ~2-4 KB, well within URL limits.
      const payload = JSON.stringify({
        s: result.score,
        p: result.present.map((k) => [k.keyword, k.frequency, k.location, k.matchStrength]),
        m: result.missing.map((k) => [k.keyword, k.frequency]),
        t: result.totalKeywords,
      });
      const encoded = btoa(encodeURIComponent(payload));
      const url = `${window.location.origin}/result#r=${encoded}`;

      navigator.clipboard.writeText(url).then(() => {
        setCopied(true);
        toast.success('Shareable link copied to clipboard!');
        setTimeout(() => setCopied(false), 2000);
      }).catch(() => {
        // Fallback: select the URL in a temporary input.
        toast.info('Copy this URL to share your result:', {
          description: url.slice(0, 120) + '…',
          duration: 5000,
        });
      });
    } catch {
      toast.error('Could not generate share link.');
    }
  }

  return (
    <Button
      variant="outline"
      size="sm"
      className="gap-1.5"
      onClick={handleShare}
    >
      {copied ? (
        <>
          <Check className="size-4 text-emerald-600" />
          Copied!
        </>
      ) : (
        <>
          <Share2 className="size-4" />
          Share result
        </>
      )}
    </Button>
  );
}

/** Decode a shared result from the URL hash. Returns null if invalid. */
export function decodeSharedResult(hash: string): ScoreResult | null {
  try {
    if (!hash.startsWith('#r=')) return null;
    const encoded = hash.slice(3);
    const payload = JSON.parse(decodeURIComponent(atob(encoded)));
    return {
      score: payload.s,
      present: payload.p.map(
        ([keyword, frequency, location, matchStrength]: [string, number, string, string]) => ({
          keyword,
          frequency,
          location,
          line: 0,
          section: null,
          matchStrength: matchStrength as 'exact' | 'synonym' | 'partial',
        })
      ),
      missing: payload.m.map(([keyword, frequency]: [string, number]) => ({ keyword, frequency })),
      suggestions: [],
      totalKeywords: payload.t,
    };
  } catch {
    return null;
  }
}
