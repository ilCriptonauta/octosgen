import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { useGetAccount } from '@multiversx/sdk-dapp/out/react/account/useGetAccount';
import { useGetIsLoggedIn } from '@multiversx/sdk-dapp/out/react/account/useGetIsLoggedIn';
import { useGetLoginInfo } from '@multiversx/sdk-dapp/out/react/loginInfo/useGetLoginInfo';
import { UnlockPanelManager } from '@multiversx/sdk-dapp/out/managers/UnlockPanelManager';
import { ProviderFactory } from '@multiversx/sdk-dapp/out/providers/ProviderFactory';
import { ProviderTypeEnum } from '@multiversx/sdk-dapp/out/providers/types/providerFactory.types';
import { getAccountProvider } from '@multiversx/sdk-dapp/out/providers/helpers/accountProvider';
import { logoutAction } from '@multiversx/sdk-dapp/out/store/actions/sharedActions/sharedActions';
import { OOXClient, formatAmount } from '@oox-marketplace/sdk-core';
import type { OoxListingInfo, WalletNftAttribute, WalletNftItem, WalletState, WalletType } from '../types/octos';
import { MULTIVERSX_API_URL, OCTOS_OG_COLLECTION_TICKER, OOX_API_KEY } from '../config/multiversx';

interface WalletContextType extends WalletState {
  collectionId: string;
  connectWallet: (type: WalletType) => Promise<boolean>;
  openOfficialUnlockPanel: () => void;
  disconnectWallet: () => Promise<void>;
  verifyHolderStatus: (addressToVerify?: string) => Promise<boolean>;
  isModalOpen: boolean;
  setIsModalOpen: (open: boolean) => void;
}

const WalletContext = createContext<WalletContextType | undefined>(undefined);

/**
 * Parses raw MultiversX API NFT objects into structured WalletNftItem objects
 * and flattens all trait attributes for unlock rules evaluation.
 */
function parseWalletNfts(nfts: any[]): {
  items: WalletNftItem[];
  attributes: WalletNftAttribute[];
} {
  const items: WalletNftItem[] = [];
  const extractedAttributes: WalletNftAttribute[] = [];

  for (const nft of nfts) {
    let metaObj = nft?.metadata;
    if (typeof metaObj === 'string') {
      try {
        metaObj = JSON.parse(metaObj);
      } catch {
        metaObj = null;
      }
    }

    const nftAttrs: WalletNftAttribute[] = [];

    // 1. Standard metadata.attributes array
    const metaAttrs = metaObj?.attributes;
    if (Array.isArray(metaAttrs)) {
      for (const attr of metaAttrs) {
        if (attr && (attr.value !== undefined || attr.name !== undefined)) {
          const entry: WalletNftAttribute = {
            trait_type: String(attr.trait_type || attr.name || '*'),
            value: String(attr.value ?? attr.name ?? '')
          };
          nftAttrs.push(entry);
          extractedAttributes.push(entry);
        }
      }
    }

    // 2. Tags array on NFT
    if (Array.isArray(nft?.tags)) {
      for (const tag of nft.tags) {
        if (tag) {
          extractedAttributes.push({ trait_type: '*', value: String(tag) });
        }
      }
    }

    // 3. Base64-encoded ESDT attributes string
    if (typeof nft?.attributes === 'string' && nft.attributes.length > 0) {
      try {
        const decoded = atob(nft.attributes);
        extractedAttributes.push({ trait_type: '*', value: decoded });
      } catch {
        // ignore invalid base64
      }
    }

    // 4. NFT Name
    if (typeof nft?.name === 'string') {
      extractedAttributes.push({ trait_type: '*', value: nft.name });
    }

    const mediaItem = Array.isArray(nft?.media) && nft.media.length > 0 ? nft.media[0] : null;
    const imageUrl = mediaItem?.url || nft?.url || '';
    const thumbnailUrl = mediaItem?.thumbnailUrl || imageUrl;

    const rarityAttr = nftAttrs.find(
      (a) => (a.trait_type || '').toLowerCase() === 'rarity'
    );
    const bodyAttr = nftAttrs.find(
      (a) => (a.trait_type || '').toLowerCase() === 'body'
    );
    const hasAntenna = nftAttrs.some((a) =>
      (a.value || '').toLowerCase().includes('antenna')
    );

    items.push({
      identifier: String(nft?.identifier || ''),
      name: String(nft?.name || metaObj?.name || nft?.identifier || 'Octo'),
      nonce: Number(nft?.nonce || 0),
      imageUrl,
      thumbnailUrl,
      attributes: nftAttrs,
      rarity: rarityAttr?.value,
      bodyTrait: bodyAttr?.value,
      hasAntenna
    });
  }

  return { items, attributes: extractedAttributes };
}

export const WalletProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const collectionId = OCTOS_OG_COLLECTION_TICKER;

  // Real MultiversX sdk-dapp hooks
  const isLoggedIn = useGetIsLoggedIn();
  const { address: sdkAddress, username: sdkUsername } = useGetAccount();
  const { providerType } = useGetLoginInfo();

  const [fetchedHerotag, setFetchedHerotag] = useState<string | null>(null);
  const [isHolder, setIsHolder] = useState(false);
  const [holderCount, setHolderCount] = useState(0);
  const [listedCount, setListedCount] = useState(0);
  const [isVerifying, setIsVerifying] = useState(false);
  const [walletAttributes, setWalletAttributes] = useState<WalletNftAttribute[]>([]);
  const [walletNfts, setWalletNfts] = useState<WalletNftItem[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  /**
   * Verifies on MultiversX Mainnet API if the connected account holds >= 1 NFT
   * of OCTOS-b92236 across ALL paginated batches (100 per page), ALSO fetches
   * active OOX Marketplace listings for the connected address via @oox-marketplace/sdk-core,
   * and extracts all NFT items and trait attributes.
   */
  const verifyHolderStatus = useCallback(async (addressToVerify?: string): Promise<boolean> => {
    const targetAddr = addressToVerify || sdkAddress;
    if (!targetAddr) {
      setIsHolder(false);
      setHolderCount(0);
      setListedCount(0);
      setWalletAttributes([]);
      setWalletNfts([]);
      return false;
    }

    setIsVerifying(true);
    setError(null);

    try {
      const encodedAddr = encodeURIComponent(targetAddr);
      const encodedCollection = encodeURIComponent(collectionId);

      // 1. Fetch total count of NFTs in this collection & account herotag in parallel
      const countUrl = `${MULTIVERSX_API_URL}/accounts/${encodedAddr}/nfts/count?collection=${encodedCollection}`;
      const accountUrl = `${MULTIVERSX_API_URL}/accounts/${encodedAddr}`;
      let totalCount = 0;

      const [countResult, accountResult] = await Promise.allSettled([
        fetch(countUrl),
        fetch(accountUrl)
      ]);

      if (countResult.status === 'fulfilled' && countResult.value.ok) {
        try {
          const countText = await countResult.value.text();
          const parsedCount = parseInt(countText, 10);
          if (!Number.isNaN(parsedCount) && parsedCount >= 0) {
            totalCount = parsedCount;
          }
        } catch {
          // ignore parse errors
        }
      }

      if (accountResult.status === 'fulfilled' && accountResult.value.ok) {
        try {
          const accData = await accountResult.value.json();
          const rawTag = typeof accData?.username === 'string' ? accData.username.trim() : '';
          setFetchedHerotag(rawTag ? rawTag.replace(/\.elrond$/i, '') : null);
        } catch {
          // ignore account metadata errors
        }
      }

      // 2. Paginate across all batches of 100 wallet NFTs in parallel
      const pageSize = 100;
      const maxToFetch = Math.min(Math.max(totalCount, pageSize), 1500);
      const pageOffsets: number[] = [];
      for (let from = 0; from < maxToFetch; from += pageSize) {
        pageOffsets.push(from);
      }

      const walletPagesPromise = Promise.all(
        pageOffsets.map(async (from) => {
          const pageUrl = `${MULTIVERSX_API_URL}/accounts/${encodedAddr}/nfts?collection=${encodedCollection}&from=${from}&size=${pageSize}`;
          const res = await fetch(pageUrl);
          if (!res.ok) return [];
          const data = await res.json();
          return Array.isArray(data) ? data : [];
        })
      );

      // 3. In parallel, fetch active OOX Marketplace listings for this address via @oox-marketplace/sdk-core
      const ooxListingsPromise = (async () => {
        const listingsMap = new Map<string, { listing: OoxListingInfo; name?: string; nonce: number }>();
        try {
          const oox = new OOXClient({
            network: 'mainnet',
            ...(OOX_API_KEY ? { apiKey: OOX_API_KEY } : {})
          });

          const listingPageSize = 100;
          let from = 0;
          while (from < 500) {
            const page = await oox.api.getAccountListings(targetAddr, {
              from,
              size: listingPageSize
            });
            const pageItems = Array.isArray(page?.items) ? page.items : [];

            for (const item of pageItems) {
              if (item.collection === collectionId && item.isActive) {
                const decimals = typeof item.paymentTokenDecimals === 'number' ? item.paymentTokenDecimals : 18;
                const rawPrice = item.price || item.minBid || '0';
                let formattedPrice = rawPrice;
                try {
                  formattedPrice = formatAmount(rawPrice, decimals);
                } catch {
                  formattedPrice = rawPrice;
                }

                const hasActiveBid =
                  Boolean(item.currentWinner) ||
                  (Boolean(item.currentBid) && item.currentBid !== '0');

                listingsMap.set(item.identifier, {
                  name: item.name,
                  nonce: item.nonce,
                  listing: {
                    auctionId: item.auctionId,
                    price: rawPrice,
                    formattedPrice,
                    paymentToken: item.paymentToken || 'EGLD',
                    paymentTokenDecimals: decimals,
                    deadline: item.deadline,
                    priceType: item.priceType,
                    hasActiveBid
                  }
                });
              }
            }

            if (pageItems.length < listingPageSize || (typeof page?.total === 'number' && from + pageItems.length >= page.total)) {
              break;
            }
            from += listingPageSize;
          }
        } catch (ooxErr) {
          console.warn('Could not fetch OOX account listings:', ooxErr);
        }
        return listingsMap;
      })();

      const [pages, ooxListingsMap] = await Promise.all([walletPagesPromise, ooxListingsPromise]);
      const allWalletNfts = pages.flat();
      const walletIdentifiers = new Set(allWalletNfts.map((n: any) => String(n?.identifier || '')));

      // 4. Fetch full MultiversX metadata for listed Octos (held in OOX escrow contract)
      const missingListedIds = Array.from(ooxListingsMap.keys()).filter((id) => !walletIdentifiers.has(id));
      let listedRawNfts: any[] = [];

      if (missingListedIds.length > 0) {
        const batchSize = 25;
        const batches: string[][] = [];
        for (let i = 0; i < missingListedIds.length; i += batchSize) {
          batches.push(missingListedIds.slice(i, i + batchSize));
        }

        const listedBatchResults = await Promise.all(
          batches.map(async (batch) => {
            try {
              const res = await fetch(
                `${MULTIVERSX_API_URL}/nfts?identifiers=${encodeURIComponent(batch.join(','))}&size=${batch.length}`
              );
              if (!res.ok) return [];
              const data = await res.json();
              return Array.isArray(data) ? data : [];
            } catch {
              return [];
            }
          })
        );
        listedRawNfts = listedBatchResults.flat();
      }

      const walletParsed = parseWalletNfts(allWalletNfts);
      const listedParsed = parseWalletNfts(listedRawNfts);

      // Attach OOX listing info to any matching item
      const itemMap = new Map<string, WalletNftItem>();

      for (const item of walletParsed.items) {
        const match = ooxListingsMap.get(item.identifier);
        itemMap.set(item.identifier, match ? { ...item, ooxListing: match.listing } : item);
      }

      for (const item of listedParsed.items) {
        const match = ooxListingsMap.get(item.identifier);
        itemMap.set(item.identifier, match ? { ...item, ooxListing: match.listing } : item);
      }

      // Fallback in case MultiversX API didn't return metadata for a listed NFT
      for (const [identifier, entry] of ooxListingsMap.entries()) {
        if (!itemMap.has(identifier)) {
          itemMap.set(identifier, {
            identifier,
            name: entry.name || identifier,
            nonce: entry.nonce,
            imageUrl: '',
            thumbnailUrl: '',
            attributes: [],
            hasAntenna: false,
            ooxListing: entry.listing
          });
        }
      }

      const mergedItems = Array.from(itemMap.values());
      const mergedAttributes = [...walletParsed.attributes, ...listedParsed.attributes];
      const activeListedCount = mergedItems.filter((item) => Boolean(item.ooxListing)).length;

      const walletOwnedCount = totalCount > 0 ? totalCount : walletParsed.items.length;
      const finalCount = walletOwnedCount + missingListedIds.length;
      const holdsOctos = finalCount > 0 || mergedItems.length > 0;

      setIsHolder(holdsOctos);
      setHolderCount(finalCount);
      setListedCount(activeListedCount);
      setWalletAttributes(mergedAttributes);
      setWalletNfts(mergedItems);
      setIsVerifying(false);

      return holdsOctos;
    } catch {
      setIsHolder(false);
      setHolderCount(0);
      setListedCount(0);
      setWalletAttributes([]);
      setWalletNfts([]);
      setIsVerifying(false);
      return false;
    }
  }, [sdkAddress, collectionId]);

  // Automatically verify NFT ownership whenever the user logs in via sdk-dapp
  useEffect(() => {
    if (isLoggedIn && sdkAddress) {
      verifyHolderStatus(sdkAddress);
      setIsModalOpen(false);
    } else {
      setFetchedHerotag(null);
      setIsHolder(false);
      setHolderCount(0);
      setListedCount(0);
      setWalletAttributes([]);
      setWalletNfts([]);
    }
  }, [isLoggedIn, sdkAddress, verifyHolderStatus]);

  /**
   * Opens the native @multiversx/sdk-dapp UnlockPanelManager UI
   */
  const openOfficialUnlockPanel = useCallback(() => {
    setIsModalOpen(false);
    const unlockPanelManager = UnlockPanelManager.init({
      loginHandler: () => {
        setIsModalOpen(false);
      },
      onClose: async () => {
        // Panel closed
      }
    });
    unlockPanelManager.openUnlockPanel();
  }, []);

  /**
   * Connects using a specific MultiversX provider via ProviderFactory or UnlockPanelManager
   */
  const connectWallet = async (type: WalletType): Promise<boolean> => {
    setError(null);

    try {
      if (type === ProviderTypeEnum.walletConnect || type === ProviderTypeEnum.ledger) {
        setIsModalOpen(false);
        const unlockPanelManager = UnlockPanelManager.init({
          loginHandler: () => {
            setIsModalOpen(false);
          }
        });
        await unlockPanelManager.openUnlockPanel();
        unlockPanelManager.selectProvider(type);
        return true;
      }

      const provider = await ProviderFactory.create({ type });
      if (!provider) {
        throw new Error(`Unable to initialize ${type} provider.`);
      }

      const loginResult = await provider.login();
      if (loginResult?.address) {
        await verifyHolderStatus(loginResult.address);
      }
      setIsModalOpen(false);
      return true;
    } catch (err: any) {
      setError(err?.message || 'Wallet login cancelled or failed.');
      return false;
    }
  };

  /**
   * Logs out from the active MultiversX provider and clears session data
   */
  const disconnectWallet = async () => {
    try {
      const provider = getAccountProvider();
      if (provider && typeof provider.logout === 'function') {
        await provider.logout();
      }
    } catch (err) {
      console.error('Error during MultiversX logout:', err);
    } finally {
      try {
        logoutAction();
      } catch {
        // ignore if store not ready
      }
      window.sessionStorage.clear();
      localStorage.removeItem('octos_wallet_session');
      localStorage.removeItem('sdk-dapp-store');
      setFetchedHerotag(null);
      setIsHolder(false);
      setHolderCount(0);
      setListedCount(0);
      setWalletAttributes([]);
      setWalletNfts([]);
      setError(null);
    }
  };

  const activeWalletType: WalletType | null = isLoggedIn
    ? ((providerType as WalletType) || null)
    : null;

  const normalizedSdkTag =
    typeof sdkUsername === 'string' && sdkUsername.trim()
      ? sdkUsername.trim().replace(/\.elrond$/i, '')
      : null;
  const resolvedHerotag = isLoggedIn ? (fetchedHerotag || normalizedSdkTag) : null;

  return (
    <WalletContext.Provider
      value={{
        isConnected: Boolean(isLoggedIn && sdkAddress),
        address: sdkAddress || null,
        herotag: resolvedHerotag,
        isHolder,
        holderCount,
        listedCount,
        walletType: activeWalletType,
        isVerifying,
        walletAttributes,
        walletNfts,
        error,
        collectionId,
        connectWallet,
        openOfficialUnlockPanel,
        disconnectWallet,
        verifyHolderStatus,
        isModalOpen,
        setIsModalOpen
      }}
    >
      {children}
    </WalletContext.Provider>
  );
};

export const useWallet = () => {
  const context = useContext(WalletContext);
  if (!context) {
    throw new Error('useWallet must be used within a WalletProvider');
  }
  return context;
};
