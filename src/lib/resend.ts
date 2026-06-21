import { Resend } from 'resend';

/**
 * Resend is initialised lazily. When RESEND_API_KEY is absent the unlock email
 * is logged to the server console (so you can still copy the link) instead of
 * being sent — keeping the app fully functional in the sandbox.
 */
let _resend: Resend | null = null;

export function getResend(): Resend | null {
  if (_resend) return _resend;
  const key = process.env.RESEND_API_KEY;
  if (!key) return null;
  _resend = new Resend(key);
  return _resend;
}

export const RESEND_FROM =
  process.env.RESEND_FROM_ADDRESS || 'ATS Match <hello@atsmatch.app>';

interface SendUnlockEmailArgs {
  to: string;
  unlockKey: string;
  tier: string;
}

export async function sendUnlockEmail({
  to,
  unlockKey,
  tier,
}: SendUnlockEmailArgs): Promise<{ delivered: boolean; preview?: string }> {
  const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';
  const unlockLink = `${appUrl}/u/${unlockKey}`;
  const resend = getResend();

  // Demo mode — log the link so the flow is still testable.
  if (!resend) {
    console.log(
      `\n[RESEND DEMO MODE] Unlock email for ${to} (${tier}):\n  ${unlockLink}\n`
    );
    return { delivered: false, preview: unlockLink };
  }

  const { error } = await resend.emails.send({
    from: RESEND_FROM,
    to,
    subject: `Your ATS Match unlock link ($1 lifetime)`,
    html: renderUnlockEmail(unlockLink, tier),
  });

  if (error) {
    console.error('[RESEND] send failed:', error);
    return { delivered: false, preview: unlockLink };
  }
  return { delivered: true };
}

function renderUnlockEmail(unlockLink: string, tier: string): string {
  return `
  <div style="font-family:ui-sans-serif,system-ui,Arial,sans-serif;max-width:560px;margin:0 auto;padding:32px;color:#0f172a">
    <div style="font-size:20px;font-weight:700;letter-spacing:-0.02em">ATS Match</div>
    <p style="font-size:15px;line-height:1.6;color:#475569">Thanks for your ${tier === 'pro' ? 'Pro' : tier === 'supporter' ? 'Supporter' : ''} purchase. Your lifetime unlock is ready.</p>
    <p style="margin:24px 0">
      <a href="${unlockLink}" style="display:inline-block;background:#059669;color:#fff;font-weight:600;text-decoration:none;padding:12px 20px;border-radius:10px;font-size:15px">Unlock my account</a>
    </p>
    <p style="font-size:13px;color:#64748b">Or paste this link into your browser:<br><span style="color:#0f172a">${unlockLink}</span></p>
    <hr style="border:none;border-top:1px solid #e2e8f0;margin:24px 0">
    <p style="font-size:12px;color:#94a3b8">ATS Match is not affiliated with any ATS. We do not guarantee interviews. This link is tied to your email and is valid for unlimited use.</p>
  </div>`;
}
