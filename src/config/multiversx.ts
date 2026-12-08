/**
 * MultiversX Mainnet & Octos Collection Configuration
 */

// Official MultiversX Mainnet API URL
export const MULTIVERSX_API_URL = 'https://api.multiversx.com';

// WalletConnect v2 Project ID for xPortal Mobile Login (override via VITE_WALLETCONNECT_PROJECT_ID)
export const WALLETCONNECT_V2_PROJECT_ID =
  import.meta.env.VITE_WALLETCONNECT_PROJECT_ID || '9b1a9564f91cb659ffe21b73d5c4e2d8';

// Ticker of the 1st Octos Collection (GEN 0 OG) required to mint
export const OCTOS_OG_COLLECTION_TICKER = 'OCTOS-b92236';

// MultiversX Explorer URL for the 1st Octos Collection (OG)
export const OCTOS_OG_EXPLORER_URL = 'https://explorer.multiversx.com/collections/OCTOS-b92236';

// OOX Marketplace link to buy an Octos OG NFT
export const OOX_OCTOS_OG_URL = 'https://oox.art/collection/OCTOS-b92236';

// OOX Marketplace Mint Tab URL (destination for Whale Referral links)
export const OOX_OCTOS_MINT_URL = 'https://oox.art/marketplace/collections/OCTOS-b92236?tab=mint';

// Optional OOX API Key for higher rate limits (override via VITE_OOX_API_KEY)
export const OOX_API_KEY = import.meta.env.VITE_OOX_API_KEY || '';

// Target collection where new Octos will be minted
export const OCTOS_EVOLUTION_COLLECTION_TICKER = 'OCTOSEVOL-9821a3';

// Mint cost in EGLD
export const MINT_PRICE_EGLD = 0.5;

// Feature flag: set to true to re-enable the full Burn + On-Chain Mint modal
export const IS_MINT_ENABLED = false;

// Smart Contract Address for Octos Evolution Mint (override via VITE_MINT_CONTRACT)
export const MINT_CONTRACT_ADDRESS =
  import.meta.env.VITE_MINT_CONTRACT ||
  'erd1qqqqqqqqqqqqqpgqmgn03crleymaft9dk0fspa2u50nfyvqhaa5sp0u2j2';

// USDC ESDT Token ID on MultiversX Mainnet (6 decimals: 3 USDC = 3000000, 1 USDC = 1000000)
export const USDC_TOKEN_ID =
  import.meta.env.VITE_USDC_TOKEN_ID || 'USDC-c76f1f';

// Authorized Admin Wallet for Whale Referral Payouts
export const ADMIN_WALLET_ADDRESS = (
  import.meta.env.VITE_ADMIN_WALLET ||
  'erd1knr6ha4xat3juryp47x3duj4lykjhlxqhdu67vtj4ey9apy6aa5sg0hlem'
).toLowerCase();
