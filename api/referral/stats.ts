import type { VercelRequest, VercelResponse } from '@vercel/node';
import { getSupabaseAdmin } from '../_lib/supabase.js';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const rawAddress = Array.isArray(req.query.address)
      ? req.query.address[0]
      : req.query.address;

    if (!rawAddress || !/^erd1[a-z0-9]{58}$/i.test(rawAddress.trim())) {
      return res.status(400).json({ error: 'Valid MultiversX erd1 address required.' });
    }

    const address = rawAddress.trim().toLowerCase();
    const supabase = getSupabaseAdmin();

    const [refCountRes, mintsRes] = await Promise.all([
      supabase
        .from('referrals')
        .select('referee_address', { count: 'exact', head: true })
        .eq('referrer_address', address),
      supabase
        .from('referral_mints')
        .select('mint_quantity, reward_usdc_raw, status')
        .eq('referrer_address', address)
    ]);

    if (refCountRes.error) {
      throw new Error(refCountRes.error.message);
    }
    if (mintsRes.error) {
      throw new Error(mintsRes.error.message);
    }

    let totalMints = 0;
    let pendingUsdcRaw = 0n;
    let paidUsdcRaw = 0n;

    for (const row of mintsRes.data || []) {
      totalMints += Number(row.mint_quantity || 0);
      const reward = BigInt(row.reward_usdc_raw || 0);
      if (row.status === 'paid') {
        paidUsdcRaw += reward;
      } else {
        pendingUsdcRaw += reward;
      }
    }

    const totalUsdcRaw = pendingUsdcRaw + paidUsdcRaw;

    return res.status(200).json({
      address,
      referredUsers: refCountRes.count || 0,
      confirmedMints: totalMints,
      pendingUsdc: Number(pendingUsdcRaw) / 1_000_000,
      paidUsdc: Number(paidUsdcRaw) / 1_000_000,
      totalUsdc: Number(totalUsdcRaw) / 1_000_000,
      pendingUsdcRaw: pendingUsdcRaw.toString(),
      paidUsdcRaw: paidUsdcRaw.toString()
    });
  } catch (err: any) {
    return res.status(500).json({ error: err?.message || 'Failed to load referral stats' });
  }
}
