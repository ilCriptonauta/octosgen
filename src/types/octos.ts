export type TraitCategory = 
  | 'background' 
  | 'back' 
  | 'body' 
  | 'accessories' 
  | 'eyeglasses' 
  | 'head' 
  | 'front';

export type TraitRarity = 'Common' | 'Rare' | 'Epic' | 'Legendary';

export interface TraitItem {
  id: string;
  name: string;
  category: TraitCategory;
  image: string; // URL pointing to public/traits/{category}/{filename}.png
  thumbnailColor: string; // Pastel accent for thumbnail preview
  rarity: TraitRarity;
  isNone?: boolean; // For "None" / empty layer option
  svgData?: string; // Rich SVG markup for immediate real-time rendering before PNGs are uploaded
}

export type SelectedTraits = Record<TraitCategory, TraitItem>;

export interface CategoryTabConfig {
  id: TraitCategory;
  label: string;
  icon: string;
  description: string;
  allowNone: boolean;
}

export interface QuickCombo {
  id: string;
  title: string;
  subtitle: string;
  color: string;
  traitIds: Partial<Record<TraitCategory, string>>;
}

export type WalletType =
  | 'walletConnect'
  | 'extension'
  | 'crossWindow'
  | 'ledger'
  | 'passkey'
  | 'metamask';

export interface WalletNftAttribute {
  trait_type?: string;
  value: string;
}

export interface OoxListingInfo {
  auctionId: number;
  price: string; // atomic units
  formattedPrice: string; // human-readable price (e.g. "1.5")
  paymentToken: string; // e.g. "EGLD"
  paymentTokenDecimals: number;
  deadline: number;
  priceType: 'fixed' | 'auction' | 'auction-buy-now';
  hasActiveBid: boolean;
}

export interface WalletNftItem {
  identifier: string;
  name: string;
  nonce: number;
  imageUrl: string;
  thumbnailUrl: string;
  attributes: WalletNftAttribute[];
  rarity?: string;
  bodyTrait?: string;
  hasAntenna: boolean;
  ooxListing?: OoxListingInfo;
}

export interface WalletState {
  isConnected: boolean;
  address: string | null;
  herotag: string | null;
  isHolder: boolean;
  holderCount: number;
  listedCount: number;
  walletType: WalletType | null;
  isVerifying: boolean;
  walletAttributes: WalletNftAttribute[];
  walletNfts: WalletNftItem[];
  error?: string | null;
}
