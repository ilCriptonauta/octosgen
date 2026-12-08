import { createClient, type SupabaseClient } from '@supabase/supabase-js';

export const MVX_API_URL = (
  process.env.MVX_API_URL ||
  process.env.VITE_MVX_API_URL ||
  'https://api.multiversx.com'
).replace(/\/$/, '');

export const MINT_CONTRACT =
  process.env.MINT_CONTRACT ||
  process.env.VITE_MINT_CONTRACT ||
  'erd1qqqqqqqqqqqqqpgqmgn03crleymaft9dk0fspa2u50nfyvqhaa5sp0u2j2';

export const OCTOS_COLLECTION =
  process.env.OCTOS_COLLECTION ||
  process.env.VITE_OCTOS_COLLECTION ||
  'OCTOS-b92236';

export const USDC_TOKEN_ID =
  process.env.USDC_TOKEN_ID ||
  process.env.VITE_USDC_TOKEN_ID ||
  'USDC-c76f1f';

export const ADMIN_WALLET_ADDRESS = (
  process.env.ADMIN_WALLET_ADDRESS ||
  process.env.VITE_ADMIN_WALLET ||
  'erd1knr6ha4xat3juryp47x3duj4lykjhlxqhdu67vtj4ey9apy6aa5sg0hlem'
).toLowerCase();

export const MINT_PRICE_USDC_RAW = 3_000_000n; // 3 USDC (6 decimals)
export const REWARD_USDC_RAW = 1_000_000n; // 1 USDC (6 decimals)
export const WHALE_MIN_OCTOS = 101; // strictly > 100 OCTOS-b92236

let cachedClient: SupabaseClient | null = null;

export function getSupabaseAdmin(): SupabaseClient {
  if (cachedClient) return cachedClient;

  const url = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!url || !serviceKey) {
    throw new Error(
      'Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY environment variables.'
    );
  }

  cachedClient = createClient(url, serviceKey, {
    auth: { persistSession: false, autoRefreshToken: false }
  });
  return cachedClient;
}
