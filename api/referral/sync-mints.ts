import type { VercelRequest, VercelResponse } from '@vercel/node';
import {
  getSupabaseAdmin,
  MINT_CONTRACT,
  MINT_PRICE_USDC_RAW,
  MVX_API_URL,
  REWARD_USDC_RAW,
  USDC_TOKEN_ID
} from '../_lib/supabase.js';
import { requireAdminAuth } from '../_lib/mvxAuth.js';

interface MvxTx {
  txHash: string;
  sender: string;
  receiver: string;
  status: string;
  timestamp: number;
  data?: string;
  function?: string;
  action?: {
    category?: string;
    name?: string;
    arguments?: {
      transfers?: Array<{
        type?: string;
        token?: string;
        identifier?: string;
        value?: string;
      }>;
    };
  };
}

/**
 * Extracts the raw USDC-c76f1f payment amount from a MultiversX mint transaction.
 * Supports both API-decoded action.arguments.transfers and raw base64 ESDTTransfer data.
 */
function extractUsdcMintPaymentRaw(tx: MvxTx): bigint {
  const transfers = tx.action?.arguments?.transfers;
  if (Array.isArray(transfers) && transfers.length > 0) {
    let total = 0n;
    for (const tr of transfers) {
      const tokenId = tr.token || tr.identifier || '';
      if (tokenId === USDC_TOKEN_ID && tr.value) {
        try {
          total += BigInt(tr.value);
        } catch {
          // ignore malformed amount
        }
      }
    }
    if (total > 0n) return total;
  }

  // Fallback: decode base64 ESDTTransfer@<tokenHex>@<amountHex>@<funcHex>...
  if (typeof tx.data === 'string' && tx.data.length > 0) {
    try {
      const decoded = Buffer.from(tx.data, 'base64').toString('utf8');
      const parts = decoded.split('@');
      if (parts[0] === 'ESDTTransfer' && parts.length >= 4) {
        const tokenId = Buffer.from(parts[1], 'hex').toString('utf8');
        const funcName = Buffer.from(parts[3], 'hex').toString('utf8');
        if (tokenId === USDC_TOKEN_ID && funcName.toLowerCase().includes('mint')) {
          return BigInt(`0x${parts[2] || '0'}`);
        }
      }
    } catch {
      // ignore decode errors
    }
  }

  return 0n;
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST' && req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    // Allow either Admin NativeAuth or optional Vercel Cron secret
    const cronSecret = process.env.CRON_SECRET;
    const isCronAuthorized =
      Boolean(cronSecret) && req.headers.authorization === `Bearer ${cronSecret}`;

    if (!isCronAuthorized) {
      await requireAdminAuth(req);
    }

    const supabase = getSupabaseAdmin();

    // 1. Load all registered referee -> referrer mappings
    const { data: referrals, error: refError } = await supabase
      .from('referrals')
      .select('referee_address, referrer_address');

    if (refError) {
      throw new Error(refError.message);
    }

    const refereeToReferrer = new Map<string, string>();
    for (const row of referrals || []) {
      refereeToReferrer.set(
        row.referee_address.toLowerCase(),
        row.referrer_address.toLowerCase()
      );
    }

    if (refereeToReferrer.size === 0) {
      return res.status(200).json({
        syncedCount: 0,
        totalChecked: 0,
        message: 'No referrals registered yet.'
      });
    }

    // 2. Fetch confirmed transactions on the live Mint Smart Contract
    const maxPages = 5;
    const pageSize = 100;
    const txs: MvxTx[] = [];

    for (let page = 0; page < maxPages; page++) {
      const from = page * pageSize;
      const url = `${MVX_API_URL}/accounts/${encodeURIComponent(MINT_CONTRACT)}/transactions?status=success&from=${from}&size=${pageSize}`;
      const apiRes = await fetch(url);
      if (!apiRes.ok) break;
      const batch = (await apiRes.json()) as MvxTx[];
      if (!Array.isArray(batch) || batch.length === 0) break;
      txs.push(...batch);
      if (batch.length < pageSize) break;
    }

    // 3. Match mint transactions from referred wallets paid in USDC-c76f1f (3 USDC per mint)
    const rowsToInsert: Array<{
      tx_hash: string;
      minter_address: string;
      referrer_address: string;
      mint_quantity: number;
      usdc_paid_raw: string;
      reward_usdc_raw: string;
      status: 'pending';
      tx_timestamp: string;
    }> = [];

    for (const tx of txs) {
      if (tx.status !== 'success') continue;
      const sender = (tx.sender || '').toLowerCase();
      const referrer = refereeToReferrer.get(sender);
      if (!referrer || referrer === sender) continue;

      const fnName = (tx.action?.name || tx.function || '').toLowerCase();
      if (!fnName.includes('mint') && fnName !== 'esdttransfer') continue;

      const usdcPaidRaw = extractUsdcMintPaymentRaw(tx);
      if (usdcPaidRaw < MINT_PRICE_USDC_RAW) continue;

      const mintQuantity = Number(usdcPaidRaw / MINT_PRICE_USDC_RAW);
      if (mintQuantity <= 0) continue;

      const rewardUsdcRaw = BigInt(mintQuantity) * REWARD_USDC_RAW;

      rowsToInsert.push({
        tx_hash: tx.txHash,
        minter_address: sender,
        referrer_address: referrer,
        mint_quantity: mintQuantity,
        usdc_paid_raw: usdcPaidRaw.toString(),
        reward_usdc_raw: rewardUsdcRaw.toString(),
        status: 'pending',
        tx_timestamp: new Date((tx.timestamp || Math.floor(Date.now() / 1000)) * 1000).toISOString()
      });
    }

    let insertedCount = 0;
    if (rowsToInsert.length > 0) {
      const { data: inserted, error: upsertError } = await supabase
        .from('referral_mints')
        .upsert(rowsToInsert, { onConflict: 'tx_hash', ignoreDuplicates: true })
        .select('tx_hash');

      if (upsertError) {
        throw new Error(upsertError.message);
      }
      insertedCount = inserted?.length || 0;
    }

    return res.status(200).json({
      syncedCount: insertedCount,
      matchedTransactions: rowsToInsert.length,
      totalChecked: txs.length
    });
  } catch (err: any) {
    const status = err?.message?.includes('Forbidden')
      ? 403
      : err?.message?.includes('NativeAuth')
        ? 401
        : 500;
    return res.status(status).json({ error: err?.message || 'Failed to sync mints' });
  }
}
