import React, { useState, useEffect } from 'react';
import { X, Undo2, CheckCircle2, AlertCircle, ExternalLink } from 'lucide-react';
import confetti from 'canvas-confetti';
import { OOXTransactions, NETWORKS } from '@oox-marketplace/sdk-core';
import { useGetAccount } from '@multiversx/sdk-dapp/out/react/account/useGetAccount';
import { useGetNetworkConfig } from '@multiversx/sdk-dapp/out/react/network/useGetNetworkConfig';
import { getAccountProvider } from '@multiversx/sdk-dapp/out/providers/helpers/accountProvider';
import { refreshAccount } from '@multiversx/sdk-dapp/out/utils/account/refreshAccount';
import { TransactionManager } from '@multiversx/sdk-dapp/out/managers/TransactionManager';
import { useWallet } from '../context/WalletContext';
import type { WalletNftItem } from '../types/octos';

interface WithdrawFromOoxModalProps {
  nft: WalletNftItem | null;
  onClose: () => void;
}

export const WithdrawFromOoxModal: React.FC<WithdrawFromOoxModalProps> = ({ nft, onClose }) => {
  const { verifyHolderStatus } = useWallet();
  const { address: senderAddress, nonce: accountNonce } = useGetAccount();
  const { network } = useGetNetworkConfig();

  const [isWithdrawing, setIsWithdrawing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [txHash, setTxHash] = useState<string | null>(null);

  useEffect(() => {
    setError(null);
    setTxHash(null);
    setIsWithdrawing(false);
  }, [nft?.identifier]);

  if (!nft || !nft.ooxListing) return null;

  const listing = nft.ooxListing;

  const handleConfirmWithdraw = async () => {
    setError(null);

    if (!senderAddress) {
      setError('Please connect your MultiversX wallet first.');
      return;
    }

    if (listing.hasActiveBid) {
      setError('This listing already has an active bid and cannot be withdrawn.');
      return;
    }

    setIsWithdrawing(true);

    try {
      // 1. Refresh account nonce before building transaction
      await refreshAccount();

      // 2. Build OOX withdraw transaction via @oox-marketplace/sdk-core (endpoint: withdraw)
      const ooxTx = new OOXTransactions({
        chainId: network.chainId || NETWORKS.mainnet.chainId,
        marketplaceContract: NETWORKS.mainnet.marketplaceContract
      });

      const transaction = await ooxTx.cancel({
        sender: senderAddress,
        nonce: BigInt(accountNonce),
        auctionId: listing.auctionId
      });

      // 3. Sign with the active MultiversX wallet provider
      const provider = getAccountProvider();
      const signedTransactions = await provider.signTransactions([transaction]);

      // 4. Broadcast & track via TransactionManager
      const txManager = TransactionManager.getInstance();
      const sentTransactions = await txManager.send(signedTransactions);

      await txManager.track(sentTransactions, {
        transactionsDisplayInfo: {
          processingMessage: `Withdrawing ${nft.name} from OOX Marketplace...`,
          successMessage: `${nft.name} returned to your wallet!`,
          errorMessage: 'OOX withdraw transaction failed'
        }
      });

      const hash =
        (sentTransactions as any)?.[0]?.hash ||
        (signedTransactions as any)?.[0]?.getHash?.()?.toString?.() ||
        'Submitted on MultiversX';

      setTxHash(String(hash));

      confetti({
        particleCount: 70,
        spread: 60,
        origin: { y: 0.55 }
      });

      // Refresh wallet NFTs & OOX listings in background
      verifyHolderStatus(senderAddress);
    } catch (err: any) {
      setError(err?.message || 'Withdraw cancelled or failed.');
    } finally {
      setIsWithdrawing(false);
    }
  };

  return (
    <div className="modal-overlay" style={{ zIndex: 1200 }} onClick={onClose}>
      <div
        className="modal-content"
        onClick={(e) => e.stopPropagation()}
        style={{ maxWidth: '460px', padding: '26px' }}
      >
        {/* Header */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          marginBottom: '18px'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Undo2 size={20} color="#FB7185" />
            <h3 style={{
              fontFamily: 'var(--font-display)',
              fontSize: '1.22rem',
              color: 'var(--text-main)'
            }}>
              Withdraw from OOX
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
              Withdrawn from OOX!
            </h4>

            <p style={{
              fontSize: '0.88rem',
              color: 'var(--text-muted)',
              marginBottom: '18px'
            }}>
              <strong style={{ color: 'var(--text-main)' }}>{nft.name}</strong> has been delisted and returned to your MultiversX wallet.
            </p>

            <button
              type="button"
              onClick={onClose}
              className="btn-cartoon btn-neutral"
              style={{ width: '100%', padding: '11px 16px', fontSize: '0.9rem' }}
            >
              Done
            </button>
          </div>
        ) : (
          /* Withdraw Confirmation View */
          <div>
            {/* Compact NFT Summary */}
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: '14px',
              padding: '12px',
              borderRadius: '18px',
              background: 'rgba(6, 16, 32, 0.82)',
              border: '1px solid rgba(251, 113, 133, 0.28)',
              marginBottom: '16px'
            }}>
              <div style={{
                width: '62px',
                height: '62px',
                borderRadius: '14px',
                overflow: 'hidden',
                flexShrink: 0,
                border: '1.5px solid rgba(251, 113, 133, 0.45)',
                background: '#061224'
              }}>
                <img
                  src={nft.thumbnailUrl || nft.imageUrl}
                  alt={nft.name}
                  style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                />
              </div>
              <div style={{ minWidth: 0, flex: 1 }}>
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
                  color: '#67E8F9',
                  marginBottom: '4px'
                }}>
                  {nft.identifier}
                </div>
                <div style={{
                  fontSize: '0.78rem',
                  color: '#FDA4AF',
                  fontWeight: 600
                }}>
                  Listed for {listing.formattedPrice} {listing.paymentToken} • Auction #{listing.auctionId}
                </div>
              </div>
            </div>

            {listing.hasActiveBid && (
              <div style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                padding: '10px 14px',
                marginBottom: '14px',
                borderRadius: '14px',
                background: 'rgba(245, 158, 11, 0.14)',
                border: '1px solid rgba(251, 191, 36, 0.4)',
                color: '#FDE68A',
                fontSize: '0.8rem'
              }}>
                <AlertCircle size={16} color="#FBBF24" style={{ flexShrink: 0 }} />
                <span>This auction already has an active bid and cannot be withdrawn on-chain.</span>
              </div>
            )}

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

            <p style={{
              fontSize: '0.85rem',
              color: 'var(--text-muted)',
              marginBottom: '18px',
              lineHeight: 1.5
            }}>
              Withdrawing will cancel your active listing on OOX Marketplace and return <strong style={{ color: 'var(--text-main)' }}>{nft.name}</strong> directly back to your wallet.
            </p>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <button
                type="button"
                onClick={handleConfirmWithdraw}
                disabled={isWithdrawing || listing.hasActiveBid}
                className="btn-cartoon btn-peach"
                style={{
                  width: '100%',
                  padding: '13px 20px',
                  fontSize: '0.98rem'
                }}
              >
                {isWithdrawing ? (
                  <span>Sign withdraw in your wallet...</span>
                ) : (
                  <>
                    <Undo2 size={17} />
                    <span>Confirm Withdraw from OOX</span>
                  </>
                )}
              </button>

              <a
                href={`https://oox.art/nft/${nft.identifier}`}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-cartoon btn-neutral"
                style={{
                  width: '100%',
                  padding: '10px 16px',
                  fontSize: '0.84rem'
                }}
              >
                <span>View Listing on OOX</span>
                <ExternalLink size={14} color="#22D3EE" />
              </a>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
