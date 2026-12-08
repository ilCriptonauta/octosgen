import type { VercelRequest, VercelResponse } from '@vercel/node';
import { getSupabaseAdmin } from '../_lib/supabase.js';
import { requireAdminAuth } from '../_lib/mvxAuth.js';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    await requireAdminAuth(req);
    const supabase = getSupabaseAdmin();

    const [referralsRes, mintsRes] = await Promise.all([
      supabase
        .from('referrals')
        .select('referee_address, referrer_address, referrer_code, referrer_herotag, referrer_octos_count, created_at')
        .order('created_at', { ascending: false }),
      supabase
        .from('referral_mints')
        .select('tx_hash, minter_address, referrer_address, mint_quantity, reward_usdc_raw, status, tx_timestamp, payout_tx_hash, paid_at')
        .order('tx_timestamp', { ascending: false })
    ]);

    if (referralsRes.error) throw new Error(referralsRes.error.message);
    if (mintsRes.error) throw new Error(mintsRes.error.message);

    const summaryMap = new Map<
      string,
      {
        referrerAddress: string;
        referrerHerotag: string | null;
        referredUsers: number;
        pendingMints: number;
        paidMints: number;
        pendingUsdcRaw: bigint;
        paidUsdcRaw: bigint;
        pendingTxHashes: string[];
      }
    >();

    for (const ref of referralsRes.data || []) {
      const addr = ref.referrer_address.toLowerCase();
      const entry = summaryMap.get(addr) || {
        referrerAddress: addr,
        referrerHerotag: ref.referrer_herotag || null,
        referredUsers: 0,
        pendingMints: 0,
        paidMints: 0,
        pendingUsdcRaw: 0n,
        paidUsdcRaw: 0n,
        pendingTxHashes: [] as string[]
      };
      entry.referredUsers += 1;
      if (!entry.referrerHerotag && ref.referrer_herotag) {
        entry.referrerHerotag = ref.referrer_herotag;
      }
      summaryMap.set(addr, entry);
    }

    for (const mint of mintsRes.data || []) {
      const addr = mint.referrer_address.toLowerCase();
      const entry = summaryMap.get(addr) || {
        referrerAddress: addr,
        referrerHerotag: null,
        referredUsers: 0,
        pendingMints: 0,
        paidMints: 0,
        pendingUsdcRaw: 0n,
        paidUsdcRaw: 0n,
        pendingTxHashes: [] as string[]
      };

      const qty = Number(mint.mint_quantity || 0);
      const reward = BigInt(mint.reward_usdc_raw || 0);
      if (mint.status === 'paid') {
        entry.paidMints += qty;
        entry.paidUsdcRaw += reward;
      } else {
        entry.pendingMints += qty;
        entry.pendingUsdcRaw += reward;
        entry.pendingTxHashes.push(mint.tx_hash);
      }
      summaryMap.set(addr, entry);
    }

    const referrers = Array.from(summaryMap.values())
      .map((item) => ({
        referrerAddress: item.referrerAddress,
        referrerHerotag: item.referrerHerotag,
        referredUsers: item.referredUsers,
        pendingMints: item.pendingMints,
        paidMints: item.paidMints,
        pendingUsdc: Number(item.pendingUsdcRaw) / 1_000_000,
        paidUsdc: Number(item.paidUsdcRaw) / 1_000_000,
        pendingUsdcRaw: item.pendingUsdcRaw.toString(),
        paidUsdcRaw: item.paidUsdcRaw.toString(),
        pendingTxHashes: item.pendingTxHashes
      }))
      .sort((a, b) => b.pendingUsdc - a.pendingUsdc || b.referredUsers - a.referredUsers);

    const totalPendingUsdc = referrers.reduce((sum, r) => sum + r.pendingUsdc, 0);
    const totalPaidUsdc = referrers.reduce((sum, r) => sum + r.paidUsdc, 0);

    return res.status(200).json({
      totalReferrals: referralsRes.data?.length || 0,
      totalMints: (mintsRes.data || []).reduce((sum, m) => sum + Number(m.mint_quantity || 0), 0),
      totalPendingUsdc,
      totalPaidUsdc,
      referrers,
      referrals: referralsRes.data || [],
      mints: (mintsRes.data || []).map((m) => ({
        ...m,
        rewardUsdc: Number(BigInt(m.reward_usdc_raw || 0)) / 1_000_000
      }))
    });
  } catch (err: any) {
    const status = err?.message?.includes('Forbidden')
      ? 403
      : err?.message?.includes('NativeAuth')
        ? 401
        : 500;
    return res.status(status).json({ error: err?.message || 'Failed to load admin payouts' });
  }
}
