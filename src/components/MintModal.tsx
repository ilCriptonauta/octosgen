import React, { useState, useEffect } from 'react';
import { X, Sparkles, CheckCircle2, ExternalLink, ShieldCheck, AlertCircle, Flame } from 'lucide-react';
import confetti from 'canvas-confetti';
import { Transaction } from '@multiversx/sdk-core/out/core/transaction';
import { Address } from '@multiversx/sdk-core/out/core/address';
import { useGetAccount } from '@multiversx/sdk-dapp/out/react/account/useGetAccount';
import { useGetNetworkConfig } from '@multiversx/sdk-dapp/out/react/network/useGetNetworkConfig';
import { getAccountProvider } from '@multiversx/sdk-dapp/out/providers/helpers/accountProvider';
import { refreshAccount } from '@multiversx/sdk-dapp/out/utils/account/refreshAccount';
import { TransactionManager } from '@multiversx/sdk-dapp/out/managers/TransactionManager';
import type { SelectedTraits } from '../types/octos';
import { useWallet } from '../context/WalletContext';
import { CATEGORY_CONFIGS } from '../data/traitsData';
import {
  OCTOS_OG_COLLECTION_TICKER,
  OCTOS_OG_EXPLORER_URL,
  OOX_OCTOS_OG_URL,
  OCTOS_EVOLUTION_COLLECTION_TICKER,
  MINT_PRICE_EGLD,
  MINT_CONTRACT_ADDRESS,
  IS_MINT_ENABLED
} from '../config/multiversx';

interface MintModalProps {
  isOpen: boolean;
  onClose: () => void;
  selectedTraits: SelectedTraits;
}

export const MintModal: React.FC<MintModalProps> = ({
  isOpen,
  onClose,
  selectedTraits
}) => {
  const { isConnected, isHolder, holderCount, setIsModalOpen } = useWallet();
  const { address: senderAddress, nonce } = useGetAccount();
  const { network } = useGetNetworkConfig();

  const [hasConfirmedBurn, setHasConfirmedBurn] = useState(false);
  const [octoName, setOctoName] = useState('Octo Evolution #1');
  const [targetCollection, setTargetCollection] = useState(OCTOS_EVOLUTION_COLLECTION_TICKER);
  const [isMinting, setIsMinting] = useState(false);
  const [mintError, setMintError] = useState<string | null>(null);
  const [mintResult, setMintResult] = useState<{ txHash: string } | null>(null);

  // Reset to the Burn Warning modal whenever the flow is opened or closed
  useEffect(() => {
    if (!isOpen) {
      setHasConfirmedBurn(false);
      setMintResult(null);
      setMintError(null);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleMint = async () => {
    if (!isConnected || !senderAddress) {
      setIsModalOpen(true);
      return;
    }

    if (!isHolder) {
      return;
    }

    setIsMinting(true);
    setMintError(null);

    try {
      // 1. Always refresh account before building transaction to get fresh nonce
      await refreshAccount();

      // 2. Sanitize and encode mint payload
      const sanitizedName = octoName.trim().slice(0, 64) || 'Octo Evolution';
      const nameHex = Array.from(new TextEncoder().encode(sanitizedName))
        .map((b) => b.toString(16).padStart(2, '0'))
        .join('');
      const payloadData = new TextEncoder().encode(`mintEvolution@${nameHex}`);

      // 0.5 EGLD in wei (0.5 * 10^18)
      const valueInWei = BigInt(Math.round(MINT_PRICE_EGLD * 1000)) * BigInt('1000000000000000');

      const transaction = new Transaction({
        value: valueInWei,
        receiver: Address.newFromBech32(MINT_CONTRACT_ADDRESS),
        sender: Address.newFromBech32(senderAddress),
        gasLimit: BigInt(15000000),
        chainID: network.chainId || '1',
        nonce: BigInt(nonce),
        data: payloadData
      });

      // 3. Sign transaction via connected MultiversX wallet provider
      const provider = getAccountProvider();
      const signedTransactions = await provider.signTransactions([transaction]);

      // 4. Broadcast & track via TransactionManager
      const txManager = TransactionManager.getInstance();
      const sentTransactions = await txManager.send(signedTransactions);

      await txManager.track(sentTransactions, {
        transactionsDisplayInfo: {
          processingMessage: 'Minting Octo Evolution NFT...',
          successMessage: 'Octo Minted Successfully!',
          errorMessage: 'Mint transaction failed'
        }
      });

      const txHash =
        (sentTransactions as any)?.[0]?.hash ||
        (signedTransactions as any)?.[0]?.getHash?.()?.toString?.() ||
        'Submitted on MultiversX';

      setMintResult({ txHash: String(txHash) });

      confetti({
        particleCount: 120,
        spread: 80,
        origin: { y: 0.5 }
      });
    } catch (err: any) {
      setMintError(err?.message || 'Transaction cancelled or failed.');
    } finally {
      setIsMinting(false);
    }
  };

  const handleClose = () => {
    setHasConfirmedBurn(false);
    setMintResult(null);
    setMintError(null);
    onClose();
  };

  // Temporary Coming Soon Modal while Mint is disabled via IS_MINT_ENABLED flag
  if (!IS_MINT_ENABLED) {
    return (
      <div className="modal-overlay" onClick={handleClose}>
        <div
          key="coming-soon-modal"
          className="modal-content"
          onClick={(e) => e.stopPropagation()}
          style={{ maxWidth: '420px', textAlign: 'center', padding: '28px 24px' }}
        >
          <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '4px' }}>
            <button
              onClick={handleClose}
              className="ocean-close-btn"
              title="Close"
              aria-label="Close modal"
            >
              <X size={18} />
            </button>
          </div>

          <div style={{
            width: '68px',
            height: '68px',
            borderRadius: '22px',
            background: 'radial-gradient(circle at 50% 35%, rgba(34, 211, 238, 0.25) 0%, rgba(139, 92, 246, 0.25) 100%)',
            border: '2px solid rgba(34, 211, 238, 0.5)',
            boxShadow: '0 0 28px rgba(34, 211, 238, 0.25)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            margin: '0 auto 18px'
          }}>
            <Sparkles size={32} color="#22D3EE" />
          </div>

          <h3 style={{
            fontFamily: 'var(--font-display)',
            fontSize: '1.5rem',
            color: 'var(--text-main)',
            marginBottom: '22px'
          }}>
            Coming Soon on OOX
          </h3>

          <button
            type="button"
            onClick={handleClose}
            className="btn-cartoon btn-primary"
            style={{
              width: '100%',
              padding: '12px 24px',
              fontSize: '0.98rem'
            }}
          >
            Close
          </button>
        </div>
      </div>
    );
  }

  // Step 1: Pre-Mint Burn Warning Modal
  if (!hasConfirmedBurn) {
    return (
      <div className="modal-overlay" onClick={handleClose}>
        <div
          key="burn-warning-modal"
          className="modal-content"
          onClick={(e) => e.stopPropagation()}
          style={{ maxWidth: '480px', textAlign: 'center' }}
        >
          {/* Top Close Row */}
          <div style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginBottom: '12px'
          }}>
            <div style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              padding: '4px 12px',
              borderRadius: '9999px',
              background: 'rgba(244, 63, 94, 0.14)',
              border: '1px solid rgba(251, 113, 133, 0.35)',
              fontSize: '0.76rem',
              fontFamily: 'var(--font-display)',
              fontWeight: 600,
              color: '#FDA4AF'
            }}>
              <Flame size={14} color="#FB7185" />
              <span>GEN 0 Evolution Protocol</span>
            </div>

            <button
              onClick={handleClose}
              className="ocean-close-btn"
              title="Close"
              aria-label="Close modal"
            >
              <X size={18} />
            </button>
          </div>

          {/* Center Flame Icon Badge */}
          <div style={{
            width: '72px',
            height: '72px',
            borderRadius: '24px',
            background: 'radial-gradient(circle at 50% 35%, rgba(251, 113, 133, 0.28) 0%, rgba(159, 18, 57, 0.25) 100%)',
            border: '2px solid rgba(251, 113, 133, 0.5)',
            boxShadow: '0 0 32px rgba(244, 63, 94, 0.3)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            margin: '8px auto 18px'
          }}>
            <Flame size={36} color="#FB7185" />
          </div>

          {/* Title */}
          <h3 style={{
            fontFamily: 'var(--font-display)',
            fontSize: '1.4rem',
            color: 'var(--text-main)',
            marginBottom: '10px'
          }}>
            Burn 1 Antenna Octo to Mint
          </h3>

          {/* Warning Description */}
          <p style={{
            fontSize: '0.92rem',
            color: 'var(--text-muted)',
            lineHeight: 1.55,
            marginBottom: '20px'
          }}>
            To proceed with minting your new Octo into the <strong style={{ color: '#67E8F9' }}>Octos Evolution</strong> collection, you will need to burn <strong style={{ color: '#FDA4AF' }}>1 OCTOS with antenna</strong> from the <strong style={{ color: 'var(--text-main)' }}>GEN 0</strong> collection (
            <a
              href={OCTOS_OG_EXPLORER_URL}
              target="_blank"
              rel="noopener noreferrer"
              style={{ color: '#22D3EE', textDecoration: 'underline', fontWeight: 600 }}
            >
              {OCTOS_OG_COLLECTION_TICKER}
            </a>
            ).
          </p>

          {/* Summary Box */}
          <div style={{
            background: 'rgba(6, 16, 32, 0.82)',
            border: '1.5px solid rgba(251, 113, 133, 0.28)',
            borderRadius: '18px',
            padding: '14px 16px',
            marginBottom: '24px',
            textAlign: 'left',
            display: 'flex',
            flexDirection: 'column',
            gap: '8px'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '0.82rem' }}>
              <span style={{ color: 'var(--text-muted)' }}>Required to Burn:</span>
              <span style={{ fontFamily: 'var(--font-display)', fontWeight: 600, color: '#FDA4AF' }}>
                1x GEN 0 Octo (with Antenna)
              </span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '0.82rem' }}>
              <span style={{ color: 'var(--text-muted)' }}>GEN 0 Collection:</span>
              <a
                href={OCTOS_OG_EXPLORER_URL}
                target="_blank"
                rel="noopener noreferrer"
                style={{
                  fontFamily: 'monospace',
                  fontWeight: 600,
                  color: '#67E8F9',
                  textDecoration: 'none',
                  background: 'rgba(34, 211, 238, 0.12)',
                  padding: '2px 8px',
                  borderRadius: '6px'
                }}
              >
                {OCTOS_OG_COLLECTION_TICKER} ↗
              </a>
            </div>
          </div>

          {/* CTA Button: Let's Burn */}
          <button
            type="button"
            onClick={() => setHasConfirmedBurn(true)}
            className="btn-cartoon btn-primary"
            style={{
              width: '100%',
              padding: '14px 24px',
              fontSize: '1.08rem',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '8px'
            }}
          >
            <Flame size={20} />
            <span>Let's Burn</span>
          </button>
        </div>
      </div>
    );
  }

  // Step 2: Main Mint Modal
  return (
    <div className="modal-overlay" onClick={handleClose}>
      <div
        key="mint-form-modal"
        className="modal-content"
        onClick={(e) => e.stopPropagation()}
        style={{ maxWidth: '560px' }}
      >
        {/* Header */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          marginBottom: '20px'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{ fontSize: '1.4rem' }}>⚡</span>
            <h3 style={{
              fontFamily: 'var(--font-display)',
              fontSize: '1.25rem',
              color: 'var(--text-main)'
            }}>
              Mint on MultiversX
            </h3>
          </div>
          <button
            onClick={handleClose}
            className="ocean-close-btn"
          >
            <X size={18} />
          </button>
        </div>

        {mintResult ? (
          /* Mint Success Screen */
          <div style={{ textAlign: 'center', padding: '16px 0' }}>
            <div style={{
              width: '64px',
              height: '64px',
              borderRadius: '50%',
              background: 'rgba(16, 185, 129, 0.16)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              margin: '0 auto 16px',
              border: '2px solid rgba(45, 212, 191, 0.5)',
              boxShadow: '0 0 24px rgba(45, 212, 191, 0.25)'
            }}>
              <CheckCircle2 size={36} color="#2DD4BF" />
            </div>

            <h4 style={{
              fontFamily: 'var(--font-display)',
              fontSize: '1.3rem',
              color: '#6EE7B7',
              marginBottom: '8px'
            }}>
              Octo Minted Successfully! 🎉
            </h4>

            <p style={{
              fontSize: '0.9rem',
              color: 'var(--text-muted)',
              marginBottom: '20px'
            }}>
              The transaction has been submitted and confirmed on the MultiversX blockchain in collection <strong style={{ color: '#67E8F9' }}>{targetCollection}</strong>.
            </p>

            <div style={{
              background: 'rgba(5, 13, 26, 0.85)',
              padding: '12px 14px',
              borderRadius: '16px',
              border: '1px solid rgba(56, 189, 248, 0.25)',
              fontFamily: 'monospace',
              fontSize: '0.82rem',
              color: '#67E8F9',
              wordBreak: 'break-all',
              marginBottom: '24px'
            }}>
              Tx Hash: {mintResult.txHash}
            </div>

            <div style={{ display: 'flex', gap: '12px' }}>
              <a
                href={`https://explorer.multiversx.com/transactions/${mintResult.txHash}`}
                target="_blank"
                rel="noreferrer"
                className="btn-cartoon btn-neutral"
                style={{ flex: 1, padding: '12px', fontSize: '0.9rem' }}
              >
                <span>View on Explorer</span>
                <ExternalLink size={16} />
              </a>

              <button
                onClick={handleClose}
                className="btn-cartoon btn-primary"
                style={{ flex: 1, padding: '12px', fontSize: '0.9rem' }}
              >
                Done
              </button>
            </div>
          </div>
        ) : (
          /* Mint Form */
          <div>
            {/* Holder Status Banner */}
            {isConnected ? (
              isHolder ? (
                <div style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '10px',
                  padding: '12px 16px',
                  background: 'rgba(6, 78, 59, 0.4)',
                  border: '1.5px solid rgba(45, 212, 191, 0.4)',
                  borderRadius: '16px',
                  marginBottom: '18px'
                }}>
                  <ShieldCheck size={22} color="#2DD4BF" />
                  <div>
                    <div style={{ fontFamily: 'var(--font-display)', fontSize: '0.88rem', fontWeight: 600, color: '#A7F3D0' }}>
                      Verified Octos OG Holder ({holderCount} owned)
                    </div>
                    <div style={{ fontSize: '0.78rem', color: '#6EE7B7' }}>
                      Qualified to mint new Octos into Octos Evolution collection.
                    </div>
                  </div>
                </div>
              ) : (
                <div style={{
                  background: 'rgba(120, 53, 15, 0.32)',
                  border: '1.5px solid rgba(251, 191, 36, 0.4)',
                  borderRadius: '18px',
                  padding: '16px',
                  marginBottom: '18px'
                }}>
                  <div style={{ display: 'flex', alignItems: 'flex-start', gap: '10px', marginBottom: '12px' }}>
                    <AlertCircle size={22} color="#FBBF24" style={{ flexShrink: 0, marginTop: '2px' }} />
                    <div>
                      <div style={{ fontFamily: 'var(--font-display)', fontSize: '0.92rem', fontWeight: 700, color: '#FDE68A' }}>
                        Octos OG Required to Mint
                      </div>
                      <div style={{ fontSize: '0.82rem', color: '#FEF3C7', marginTop: '2px', lineHeight: 1.45, opacity: 0.9 }}>
                        To mint a new Octo into the <strong>Octos Evolution</strong> collection, your connected wallet must hold at least 1 <strong>Octos OG</strong> NFT (
                        <a
                          href={OCTOS_OG_EXPLORER_URL}
                          target="_blank"
                          rel="noopener noreferrer"
                          style={{ color: '#67E8F9', textDecoration: 'underline', fontWeight: 600 }}
                        >
                          {OCTOS_OG_COLLECTION_TICKER}
                        </a>
                        ).
                      </div>
                    </div>
                  </div>

                  <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '10px 14px',
                    background: 'rgba(6, 16, 32, 0.78)',
                    borderRadius: '12px',
                    border: '1px solid rgba(251, 191, 36, 0.3)',
                    gap: '10px',
                    flexWrap: 'wrap'
                  }}>
                    <span style={{ fontSize: '0.8rem', color: '#FDE68A', fontWeight: 500 }}>
                      Acquire an Octos OG on OOX to unlock minting:
                    </span>
                    <a
                      href={OOX_OCTOS_OG_URL}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn-cartoon btn-accent"
                      style={{
                        padding: '6px 14px',
                        fontSize: '0.82rem',
                        textDecoration: 'none',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '6px'
                      }}
                    >
                      <span>Buy on OOX</span>
                      <ExternalLink size={13} />
                    </a>
                  </div>
                </div>
              )
            ) : null}

            {/* Mint error message if transaction fails or is rejected */}
            {mintError && (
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
                <span>{mintError}</span>
              </div>
            )}

            {/* Octo Name */}
            <div style={{ marginBottom: '14px' }}>
              <label style={{
                display: 'block',
                fontFamily: 'var(--font-display)',
                fontSize: '0.88rem',
                fontWeight: 600,
                color: 'var(--text-main)',
                marginBottom: '6px'
              }}>
                NFT Name
              </label>
              <input
                type="text"
                value={octoName}
                onChange={(e) => setOctoName(e.target.value)}
                className="ocean-input"
              />
            </div>

            {/* Target Collection */}
            <div style={{ marginBottom: '16px' }}>
              <label style={{
                display: 'block',
                fontFamily: 'var(--font-display)',
                fontSize: '0.88rem',
                fontWeight: 600,
                color: 'var(--text-main)',
                marginBottom: '6px'
              }}>
                Target Collection (MultiversX)
              </label>
              <input
                type="text"
                value={targetCollection}
                onChange={(e) => setTargetCollection(e.target.value)}
                className="ocean-input"
                style={{ fontFamily: 'monospace', fontSize: '0.88rem' }}
              />
            </div>

            {/* Traits Summary Preview */}
            <div style={{ marginBottom: '20px' }}>
              <label style={{
                display: 'block',
                fontFamily: 'var(--font-display)',
                fontSize: '0.88rem',
                fontWeight: 600,
                color: 'var(--text-main)',
                marginBottom: '6px'
              }}>
                Selected Traits
              </label>
              <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fill, minmax(130px, 1fr))',
                gap: '8px',
                maxHeight: '140px',
                overflowY: 'auto',
                padding: '8px',
                background: 'rgba(5, 13, 26, 0.72)',
                borderRadius: '16px',
                border: '1px solid rgba(56, 189, 248, 0.2)'
              }}>
                {CATEGORY_CONFIGS.map(({ id: cat, label }) => {
                  const trait = selectedTraits[cat];
                  if (!trait || trait.isNone) return null;
                  return (
                    <div
                      key={cat}
                      style={{
                        padding: '7px 10px',
                        background: 'rgba(14, 32, 58, 0.85)',
                        borderRadius: '10px',
                        border: '1px solid rgba(56, 189, 248, 0.18)',
                        fontSize: '0.78rem'
                      }}
                    >
                      <div style={{ color: '#67E8F9', fontSize: '0.7rem' }}>
                        {label}
                      </div>
                      <div style={{ fontWeight: 600, color: 'var(--text-main)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                        {trait.name}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Gas & Fee breakdown */}
            <div style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '12px 14px',
              background: 'rgba(14, 32, 58, 0.75)',
              border: '1px solid rgba(56, 189, 248, 0.22)',
              borderRadius: '14px',
              marginBottom: '20px',
              fontSize: '0.85rem'
            }}>
              <span style={{ color: 'var(--text-muted)' }}>Minting Cost:</span>
              <span style={{ fontFamily: 'var(--font-display)', fontWeight: 700, color: '#67E8F9' }}>
                {MINT_PRICE_EGLD} EGLD + Gas (~0.005 EGLD)
              </span>
            </div>

            {/* Mint Action Button */}
            {!isConnected ? (
              <button
                onClick={() => setIsModalOpen(true)}
                className="btn-cartoon btn-primary"
                style={{
                  width: '100%',
                  padding: '14px',
                  fontSize: '1.05rem'
                }}
              >
                Connect Wallet to Mint
              </button>
            ) : !isHolder ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <button
                  disabled={true}
                  className="btn-cartoon"
                  style={{
                    width: '100%',
                    padding: '14px',
                    fontSize: '1rem',
                    background: 'rgba(15, 23, 42, 0.8)',
                    color: '#64748B',
                    border: '1.5px solid rgba(100, 116, 139, 0.3)',
                    cursor: 'not-allowed',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '8px'
                  }}
                >
                  <AlertCircle size={18} color="#FBBF24" />
                  <span>Octos OG Required to Mint</span>
                </button>
                <a
                  href={OOX_OCTOS_OG_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '6px',
                    textAlign: 'center',
                    fontSize: '0.85rem',
                    color: '#67E8F9',
                    fontWeight: 600,
                    textDecoration: 'underline',
                    padding: '4px'
                  }}
                >
                  <span>Browse Octos OG collection on OOX</span>
                  <ExternalLink size={13} />
                </a>
              </div>
            ) : (
              <button
                onClick={handleMint}
                disabled={isMinting}
                className="btn-cartoon btn-primary"
                style={{
                  width: '100%',
                  padding: '14px',
                  fontSize: '1.05rem',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '8px'
                }}
              >
                {isMinting ? (
                  <span>Signing transaction & minting on MultiversX...</span>
                ) : (
                  <>
                    <Sparkles size={18} />
                    <span>Confirm & Mint NFT ({MINT_PRICE_EGLD} EGLD)</span>
                  </>
                )}
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
