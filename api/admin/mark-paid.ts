import type { VercelRequest, VercelResponse } from '@vercel/node';
import { getSupabaseAdmin } from '../_lib/supabase.js';
import { requireAdminAuth } from '../_lib/mvxAuth.js';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    await requireAdminAuth(req);
    const { referrerAddress, txHashes, payoutTxHash } = (req.body || {}) as {
      referrerAddress?: string;
      txHashes?: string[];
      payoutTxHash?: string;
    };

    if (!referrerAddress || !Array.isArray(txHashes) || txHashes.length === 0 || !payoutTxHash) {
      return res.status(400).json({
        error: 'referrerAddress, txHashes[], and payoutTxHash are required.'
      });
    }

    const supabase = getSupabaseAdmin();

    const { data, error } = await supabase
      .from('referral_mints')
      .update({
        status: 'paid',
        payout_tx_hash: payoutTxHash.trim(),
        paid_at: new Date().toISOString()
      })
      .eq('referrer_address', referrerAddress.toLowerCase())
      .eq('status', 'pending')
      .in('tx_hash', txHashes)
      .select('tx_hash');

    if (error) {
      throw new Error(error.message);
    }

    return res.status(200).json({
      updatedCount: data?.length || 0,
      payoutTxHash: payoutTxHash.trim()
    });
  } catch (err: any) {
    const status = err?.message?.includes('Forbidden')
      ? 403
      : err?.message?.includes('NativeAuth')
        ? 401
        : 500;
    return res.status(status).json({ error: err?.message || 'Failed to mark payouts as paid' });
  }
}
