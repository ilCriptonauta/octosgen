import type { VercelRequest, VercelResponse } from '@vercel/node';
import { getSupabaseAdmin, WHALE_MIN_OCTOS } from '../_lib/supabase.js';
import {
  fetchOctosCount,
  resolveReferrerCode,
  verifyNativeAuthFromRequest
} from '../_lib/mvxAuth.js';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const auth = await verifyNativeAuthFromRequest(req);
    const refereeAddress = auth.address;

    const { referrerCode } = (req.body || {}) as { referrerCode?: string };
    if (!referrerCode || typeof referrerCode !== 'string') {
      return res.status(400).json({ error: 'Missing referrerCode' });
    }

    const supabase = getSupabaseAdmin();

    // Check if this wallet is already linked to a referrer (first-touch attribution)
    const { data: existing } = await supabase
      .from('referrals')
      .select('referee_address, referrer_address, referrer_code, referrer_herotag, created_at')
      .eq('referee_address', refereeAddress)
      .maybeSingle();

    if (existing) {
      return res.status(200).json({
        registered: false,
        alreadyLinked: true,
        referral: existing
      });
    }

    const resolved = await resolveReferrerCode(referrerCode);
    if (!resolved) {
      return res.status(404).json({ error: 'Referrer wallet or herotag not found.' });
    }

    if (resolved.address === refereeAddress) {
      return res.status(400).json({ error: 'Self-referral is not allowed.' });
    }

    // Verify Whale status on-chain (> 100 OCTOS-b92236)
    const octosCount = await fetchOctosCount(resolved.address);
    if (octosCount < WHALE_MIN_OCTOS) {
      return res.status(403).json({
        error: `Referrer does not meet Whale requirement (>100 OCTOS-b92236). Current count: ${octosCount}.`
      });
    }

    const { data: inserted, error: insertError } = await supabase
      .from('referrals')
      .insert({
        referee_address: refereeAddress,
        referrer_address: resolved.address,
        referrer_code: referrerCode.trim(),
        referrer_herotag: resolved.herotag,
        referrer_octos_count: octosCount
      })
      .select()
      .single();

    if (insertError) {
      return res.status(500).json({ error: insertError.message });
    }

    return res.status(201).json({
      registered: true,
      alreadyLinked: false,
      referral: inserted
    });
  } catch (err: any) {
    const status = err?.message?.includes('Missing MultiversX NativeAuth') ? 401 : 400;
    return res.status(status).json({ error: err?.message || 'Failed to register referral' });
  }
}
