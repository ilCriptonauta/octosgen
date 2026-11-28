import React, { useState, useEffect } from 'react';
import { X, Tag, CheckCircle2, ExternalLink, AlertCircle, Sparkles } from 'lucide-react';
import confetti from 'canvas-confetti';
import {
  OOXTransactions,
  NETWORKS,
  EGLD,
  deadlineFromDays,
  parseAmount
} from '@oox-marketplace/sdk-core';
import { useGetAccount } from '@multiversx/sdk-dapp/out/react/account/useGetAccount';
import { useGetNetworkConfig } from '@multiversx/sdk-dapp/out/react/network/useGetNetworkConfig';
import { getAccountProvider } from '@multiversx/sdk-dapp/out/providers/helpers/accountProvider';
import { refreshAccount } from '@multiversx/sdk-dapp/out/utils/account/refreshAccount';
import { TransactionManager } from '@multiversx/sdk-dapp/out/managers/TransactionManager';
import { OCTOS_OG_COLLECTION_TICKER } from '../config/multiversx';
import { useWallet } from '../context/WalletContext';
import type { WalletNftItem } from '../types/octos';

interface ListOnOoxModalProps {
  nft: WalletNftItem | null;
  onClose: () => void;
}

const DURATION_OPTIONS = [
  { label: '7 Days', days: 7 },
  { label: '14 Days', days: 14 },
  { label: '30 Days', days: 30 },
  { label: '90 Days', days: 90 }
];

export const ListOnOoxModal: React.FC<ListOnOoxModalProps> = ({ nft, onClose }) => {
  const { verifyHolderStatus } = useWallet();
  const { address: senderAddress, nonce: accountNonce } = useGetAccount();
  const { network } = useGetNetworkConfig();

  const [priceEgld, setPriceEgld] = useState('1.0');
  const [durationDays, setDurationDays] = useState<number>(30);
  const [isListing, setIsListing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [txHash, setTxHash] = useState<string | null>(null);

  useEffect(() => {
    setPriceEgld('1.0');
    setDurationDays(30);
    setError(null);
    setTxHash(null);
    setIsListing(false);
  }, [nft?.identifier]);

  if (!nft) return null;

  const handleConfirmList = async () => {
    setError(null);

    if (!senderAddress) {
      setError('Please connect your MultiversX wallet first.');
      return;
    }

    const trimmedPrice = priceEgld.trim().replace(',', '.');
    if (!trimmedPrice || Number.isNaN(Number(trimmedPrice)) || Number(trimmedPrice) <= 0) {
      setError('Please enter a valid price greater than 0 EGLD.');
      return;
    }

    let atomicPrice: bigint;
    try {
      atomicPrice = parseAmount(trimmedPrice, 18);
      if (atomicPrice <= 0n) {
        setError('Price must be greater than 0 EGLD.');
        return;
      }
    } catch (err: any) {
      setError(err?.message || 'Invalid price format (max 18 decimals).');
      return;
    }

    setIsListing(true);

    try {
      // 1. Always refresh account nonce before building transaction
      await refreshAccount();

      // 2. Build OOX fixed-price listing transaction using @oox-marketplace/sdk-core
      const ooxTx = new OOXTransactions({
        chainId: network.chainId || NETWORKS.mainnet.chainId,
        marketplaceContract: NETWORKS.mainnet.marketplaceContract
      });

      const collection = nft.identifier.split('-').slice(0, 2).join('-') || OCTOS_OG_COLLECTION_TICKER;

      const transactions = await ooxTx.list({
        sender: senderAddress,
        nonce: BigInt(accountNonce),
        nfts: [
          {
            collection,
            nftNonce: nft.nonce,
            quantity: 1n
          }
        ],
        minBid: atomicPrice,
        maxBid: atomicPrice,
        paymentToken: EGLD,
        deadline: deadlineFromDays(durationDays)
      });

      // 3. Sign with the active MultiversX wallet provider
      const provider = getAccountProvider();
      const signedTransactions = await provider.signTransactions(transactions);

      // 4. Broadcast & track via TransactionManager
      const txManager = TransactionManager.getInstance();
      const sentTransactions = await txManager.send(signedTransactions);

      await txManager.track(sentTransactions, {
        transactionsDisplayInfo: {
          processingMessage: `Listing ${nft.name} on OOX Marketplace...`,
          successMessage: `${nft.name} successfully listed on OOX!`,
          errorMessage: 'OOX listing transaction failed'
        }
      });

      const hash =
        (sentTransactions as any)?.[0]?.hash ||
        (signedTransactions as any)?.[0]?.getHash?.()?.toString?.() ||
        'Submitted on MultiversX';

      setTxHash(String(hash));

      confetti({
        particleCount: 90,
        spread: 70,
        origin: { y: 0.55 }
      });

      // Refresh wallet NFTs in background
      verifyHolderStatus(senderAddress);
    } catch (err: any) {
      setError(err?.message || 'Listing cancelled or failed.');
    } finally {
      setIsListing(false);
    }
  };

  return (
    <div className="modal-overlay" style={{ zIndex: 1200 }} onClick={onClose}>
      <div
        className="modal-content"
        onClick={(e) => e.stopPropagation()}
        style={{ maxWidth: '480px', padding: '26px' }}
      >
        {/* Header */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          marginBottom: '18px'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Tag size={20} color="#22D3EE" />
            <h3 style={{
              fontFamily: 'var(--font-display)',
              fontSize: '1.22rem',
              color: 'var(--text-main)'
            }}>
              List on OOX Marketplace
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="ocean-close-btn"
            aria-label="Close modal"
          >
            <X size={18} />
          </button>
        </div>

        {txHash ? (
          /* Success View */
          <div style={{ textAlign: 'center', padding: '10px 0' }}>
            <div style={{
              width: '62px',
              height: '62px',
              borderRadius: '50%',
              background: 'rgba(16, 185, 129, 0.16)',
              border: '2px solid rgba(45, 212, 191, 0.5)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              margin: '0 auto 14px'
            }}>
              <CheckCircle2 size={34} color="#2DD4BF" />
            </div>

            <h4 style={{
              fontFamily: 'var(--font-display)',
              fontSize: '1.25rem',
              color: '#6EE7B7',
              marginBottom: '8px'
            }}>
              Listed on OOX!
            </h4>

            <p style={{
              fontSize: '0.88rem',
              color: 'var(--text-muted)',
              marginBottom: '18px'
            }}>
              <strong style={{ color: 'var(--text-main)' }}>{nft.name}</strong> has been listed for{' '}
              <strong style={{ color: '#67E8F9' }}>{priceEgld} EGLD</strong> on OOX Marketplace.
            </p>

            <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
              <a
                href={`https://oox.art/nft/${nft.identifier}`}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-cartoon btn-lilac"
                style={{ flex: 1, padding: '11px 14px', fontSize: '0.88rem' }}
              >
                <span>View on OOX</span>
                <ExternalLink size={15} />
              </a>
              <button
                type="button"
                onClick={onClose}
                className="btn-cartoon btn-neutral"
                style={{ flex: 1, padding: '11px 14px', fontSize: '0.88rem' }}
              >
                Done
              </button>
            </div>
          </div>
        ) : (
          /* Listing Form */
          <div>
            {/* Compact NFT Summary */}
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: '14px',
              padding: '12px',
              borderRadius: '18px',
              background: 'rgba(6, 16, 32, 0.82)',
              border: '1px solid rgba(56, 189, 248, 0.22)',
              marginBottom: '18px'
            }}>
              <div style={{
                width: '62px',
                height: '62px',
                borderRadius: '14px',
                overflow: 'hidden',
                flexShrink: 0,
                border: '1.5px solid rgba(34, 211, 238, 0.4)',
                background: '#061224'
              }}>
                <img
                  src={nft.thumbnailUrl || nft.imageUrl}
                  alt={nft.name}
                  style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                />
              </div>
              <div style={{ minWidth: 0 }}>
                <div style={{
                  fontFamily: 'var(--font-display)',
                  fontWeight: 700,
                  fontSize: '1.02rem',
                  color: 'var(--text-main)'
                }}>
                  {nft.name}
                </div>
                <div style={{
                  fontSize: '0.76rem',
                  fontFamily: 'monospace',
                  color: '#67E8F9'
                }}>
                  {nft.identifier}
                </div>
              </div>
            </div>

            {/* Error Banner */}
            {error && (
              <div style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                padding: '10px 14px',
                marginBottom: '14px',
                borderRadius: '14px',
                background: 'rgba(244, 63, 94, 0.14)',
                border: '1px solid rgba(251, 113, 133, 0.4)',
                color: '#FDA4AF',
                fontSize: '0.8rem'
              }}>
                <AlertCircle size={16} color="#FB7185" style={{ flexShrink: 0 }} />
                <span>{error}</span>
              </div>
            )}

            {/* Price Input */}
            <div style={{ marginBottom: '16px' }}>
              <label style={{
                display: 'block',
                fontFamily: 'var(--font-display)',
                fontSize: '0.86rem',
                fontWeight: 600,
                color: 'var(--text-main)',
                marginBottom: '6px'
              }}>
                Fixed Price (EGLD)
              </label>
              <div style={{ position: 'relative' }}>
                <input
                  type="text"
                  inputMode="decimal"
                  value={priceEgld}
                  onChange={(e) => setPriceEgld(e.target.value)}
                  placeholder="1.5"
                  className="ocean-input"
                  style={{ paddingRight: '64px', fontFamily: 'monospace', fontSize: '1rem', fontWeight: 600 }}
                />
                <span style={{
                  position: 'absolute',
                  right: '14px',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  fontFamily: 'var(--font-display)',
                  fontWeight: 700,
                  fontSize: '0.85rem',
                  color: '#22D3EE'
                }}>
                  EGLD
                </span>
              </div>
            </div>

            {/* Duration Selector */}
            <div style={{ marginBottom: '22px' }}>
              <label style={{
                display: 'block',
                fontFamily: 'var(--font-display)',
                fontSize: '0.86rem',
                fontWeight: 600,
                color: 'var(--text-main)',
                marginBottom: '8px'
              }}>
                Listing Duration
              </label>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '8px' }}>
                {DURATION_OPTIONS.map((opt) => {
                  const isActive = durationDays === opt.days;
                  return (
                    <button
                      key={opt.days}
                      type="button"
                      onClick={() => setDurationDays(opt.days)}
                      className="btn-cartoon btn-neutral"
                      style={{
                        padding: '8px 6px',
                        fontSize: '0.8rem',
                        borderRadius: '12px',
                        borderColor: isActive ? '#22D3EE' : 'rgba(56, 189, 248, 0.22)',
                        background: isActive ? 'rgba(14, 116, 144, 0.38)' : undefined,
                        color: isActive ? '#67E8F9' : 'var(--text-muted)'
                      }}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Submit Button */}
            <button
              type="button"
              onClick={handleConfirmList}
              disabled={isListing}
              className="btn-cartoon btn-primary"
              style={{
                width: '100%',
                padding: '13px 20px',
                fontSize: '1rem'
              }}
            >
              {isListing ? (
                <span>Sign transaction in your wallet...</span>
              ) : (
                <>
                  <Sparkles size={18} />
                  <span>Confirm & List for {priceEgld || '0'} EGLD</span>
                </>
              )}
            </button>

            <div style={{
              marginTop: '12px',
              textAlign: 'center',
              fontSize: '0.73rem',
              color: 'var(--text-muted)'
            }}>
              Powered by <strong style={{ color: '#67E8F9' }}>@oox-marketplace/sdk-core</strong> • Shared OOX Mainnet Liquidity
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
