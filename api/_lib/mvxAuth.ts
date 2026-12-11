import { NativeAuthServer } from '@multiversx/sdk-native-auth-server';
import type { VercelRequest } from '@vercel/node';
import { ADMIN_WALLET_ADDRESS, MVX_API_URL, OCTOS_COLLECTION } from './supabase.js';

const nativeAuthServer = new NativeAuthServer({
  apiUrl: MVX_API_URL,
  maxExpirySeconds: 86400,
  acceptedOrigins: [
    'https://octosgen.vercel.app',
    'http://localhost:5173',
    'http://127.0.0.1:5173',
    ...(process.env.VERCEL_URL ? [`https://${process.env.VERCEL_URL}`] : [])
  ]
});

export interface VerifiedNativeAuth {
  address: string;
  origin: string;
}

/**
 * Extracts and cryptographically validates a MultiversX NativeAuth Bearer token
 * from the Authorization header against MultiversX Mainnet.
 */
export async function verifyNativeAuthFromRequest(
  req: VercelRequest
): Promise<VerifiedNativeAuth> {
  const authHeader = req.headers.authorization || '';
  const token = authHeader.startsWith('Bearer ')
    ? authHeader.slice(7).trim()
    : '';

  if (!token) {
    throw new Error('Missing MultiversX NativeAuth Bearer token.');
  }

  const result = await nativeAuthServer.validate(token);
  if (!result || !result.address) {
    throw new Error('Invalid MultiversX NativeAuth token.');
  }

  return {
    address: result.address.toLowerCase(),
    origin: result.origin
  };
}

/**
 * Verifies that the request is authenticated as the authorized Admin wallet.
 */
export async function requireAdminAuth(req: VercelRequest): Promise<VerifiedNativeAuth> {
  const verified = await verifyNativeAuthFromRequest(req);
  if (verified.address !== ADMIN_WALLET_ADDRESS) {
    throw new Error('Forbidden: wallet is not authorized as Admin.');
  }
  return verified;
}

/**
 * Resolves a referral code (either an erd1... address or a MultiversX herotag)
 * to a canonical lowercase bech32 address and optional herotag.
 */
export async function resolveReferrerCode(
  rawCode: string
): Promise<{ address: string; herotag: string | null } | null> {
  const cleaned = rawCode.trim().replace(/^@/, '');
  if (!cleaned) return null;

  if (/^erd1[a-z0-9]{58}$/i.test(cleaned)) {
    const addr = cleaned.toLowerCase();
    try {
      const accRes = await fetch(`${MVX_API_URL}/accounts/${encodeURIComponent(addr)}`);
      if (accRes.ok) {
        const acc = await accRes.json();
        const tag =
          typeof acc?.username === 'string' && acc.username.trim()
            ? acc.username.trim().replace(/\.elrond$/i, '')
            : null;
        return { address: addr, herotag: tag };
      }
    } catch {
      // fallback to address without herotag
    }
    return { address: addr, herotag: null };
  }

  const bareTag = cleaned.replace(/\.elrond$/i, '').toLowerCase();
  const candidates = [bareTag, `${bareTag}.elrond`];

  for (const tag of candidates) {
    const res = await fetch(
      `${MVX_API_URL}/usernames/${encodeURIComponent(tag)}`,
      { redirect: 'follow' }
    );
    if (!res.ok) continue;

    const account = await res.json().catch(() => null);
    if (account?.address) {
      return {
        address: String(account.address).toLowerCase(),
        herotag: bareTag
      };
    }
  }

  return null;
}

/**
 * Counts how many OCTOS-b92236 NFTs an address currently holds on MultiversX Mainnet.
 */
export async function fetchOctosCount(address: string): Promise<number> {
  const url = `${MVX_API_URL}/accounts/${encodeURIComponent(address)}/nfts/count?collection=${encodeURIComponent(OCTOS_COLLECTION)}`;
  const res = await fetch(url);
  if (!res.ok) return 0;
  const text = await res.text();
  const parsed = parseInt(text, 10);
  return Number.isNaN(parsed) ? 0 : parsed;
}
