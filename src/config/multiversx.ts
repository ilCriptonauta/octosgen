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

// Optional OOX API Key for higher rate limits (override via VITE_OOX_API_KEY)
export const OOX_API_KEY = import.meta.env.VITE_OOX_API_KEY || '';

// Target collection where new Octos will be minted
export const OCTOS_EVOLUTION_COLLECTION_TICKER = 'OCTOSEVOL-9821a3';

// Mint cost in EGLD
export const MINT_PRICE_EGLD = 0.5;

// Feature flag: set to true to re-enable the full Burn + On-Chain Mint modal
export const IS_MINT_ENABLED = false;

// Smart Contract / Treasury Receiver Address for Evolution Mint (override via VITE_MINT_CONTRACT_ADDRESS)
export const MINT_CONTRACT_ADDRESS =
  import.meta.env.VITE_MINT_CONTRACT_ADDRESS ||
  'erd1qqqqqqqqqqqqqpgqoctosevolution0000000000000000000000s9k4r2m';
