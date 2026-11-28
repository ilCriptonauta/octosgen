import React, { useState } from 'react';
import {
  X,
  Smartphone,
  Globe,
  Shield,
  HardDrive,
  Fingerprint,
  Layers,
  AlertCircle
} from 'lucide-react';
import { useWallet } from '../context/WalletContext';
import type { WalletType } from '../types/octos';

interface ProviderOption {
  type: WalletType;
  title: string;
  subtitle: string;
  gradient: string;
  shadow: string;
  icon: React.ReactNode;
}

const WALLET_PROVIDERS: ProviderOption[] = [
  {
    type: 'walletConnect',
    title: 'xPortal App',
    subtitle: 'Mobile App via QR Code / WalletConnect v2',
    gradient: 'linear-gradient(135deg, #06B6D4 0%, #2563EB 100%)',
    shadow: '0 4px 12px rgba(6, 182, 212, 0.35)',
    icon: <Smartphone size={22} />
  },
  {
    type: 'extension',
    title: 'MultiversX DeFi Wallet',
    subtitle: 'Chrome / Brave / Edge Browser Extension',
    gradient: 'linear-gradient(135deg, #10B981 0%, #047857 100%)',
    shadow: '0 4px 12px rgba(16, 185, 129, 0.35)',
    icon: <Shield size={22} />
  },
  {
    type: 'crossWindow',
    title: 'MultiversX Web Wallet',
    subtitle: 'Official Web Wallet (wallet.multiversx.com)',
    gradient: 'linear-gradient(135deg, #8B5CF6 0%, #6D28D9 100%)',
    shadow: '0 4px 12px rgba(139, 92, 246, 0.35)',
    icon: <Globe size={22} />
  },
  {
    type: 'ledger',
    title: 'Ledger Hardware Wallet',
    subtitle: 'Connect via USB / WebHID Hardware Security',
    gradient: 'linear-gradient(135deg, #F59E0B 0%, #D97706 100%)',
    shadow: '0 4px 12px rgba(245, 158, 11, 0.35)',
    icon: <HardDrive size={22} />
  },
  {
    type: 'passkey',
    title: 'Passkey',
    subtitle: 'Biometric Login (FaceID, TouchID, WebAuthn)',
    gradient: 'linear-gradient(135deg, #EC4899 0%, #E11D48 100%)',
    shadow: '0 4px 12px rgba(236, 72, 153, 0.35)',
    icon: <Fingerprint size={22} />
  },
  {
    type: 'metamask',
    title: 'MetaMask MultiversX Snap',
    subtitle: 'Connect using MetaMask Browser Extension',
    gradient: 'linear-gradient(135deg, #F97316 0%, #EA580C 100%)',
    shadow: '0 4px 12px rgba(249, 115, 22, 0.35)',
    icon: <Layers size={22} />
  }
];

export const WalletModal: React.FC = () => {
  const {
    isModalOpen,
    setIsModalOpen,
    connectWallet,
    error
  } = useWallet();
  const [connectingProvider, setConnectingProvider] = useState<WalletType | null>(null);

  if (!isModalOpen) return null;

  const handleProviderSelect = async (type: WalletType) => {
    setConnectingProvider(type);
    try {
      await connectWallet(type);
    } finally {
      setConnectingProvider(null);
    }
  };

  return (
    <div className="modal-overlay" onClick={() => setIsModalOpen(false)}>
      <div
        className="modal-content"
        onClick={(e) => e.stopPropagation()}
        style={{ maxWidth: '500px', maxHeight: '90vh', overflowY: 'auto' }}
      >
        {/* Header */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          marginBottom: '14px'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{ fontSize: '1.4rem' }}>🐙</span>
            <h3 style={{
              fontFamily: 'var(--font-display)',
              fontSize: '1.25rem',
              color: 'var(--text-main)'
            }}>
              Connect MultiversX Wallet
            </h3>
          </div>
          <button
            onClick={() => setIsModalOpen(false)}
            className="ocean-close-btn"
            aria-label="Close wallet modal"
          >
            <X size={18} />
          </button>
        </div>

        <p style={{
          fontSize: '0.86rem',
          color: 'var(--text-muted)',
          marginBottom: '18px'
        }}>
          Connect your MultiversX wallet to verify ownership of at least 1 1st Collection Octo and unlock exclusive traits.
        </p>

        {/* Error Banner if a provider connection fails */}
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

        {/* All 6 Official MultiversX Wallet Providers */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          {WALLET_PROVIDERS.map((provider) => {
            const isLoading = connectingProvider === provider.type;
            return (
              <button
                key={provider.type}
                type="button"
                disabled={connectingProvider !== null}
                onClick={() => handleProviderSelect(provider.type)}
                className="glass-card"
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '13px 16px',
                  cursor: connectingProvider ? 'wait' : 'pointer',
                  textAlign: 'left',
                  opacity: connectingProvider && !isLoading ? 0.6 : 1
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                  <div style={{
                    width: '40px',
                    height: '40px',
                    borderRadius: '12px',
                    background: provider.gradient,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: '#FFFFFF',
                    boxShadow: provider.shadow,
                    flexShrink: 0
                  }}>
                    {provider.icon}
                  </div>
                  <div>
                    <div style={{
                      fontFamily: 'var(--font-display)',
                      fontWeight: 600,
                      fontSize: '0.95rem',
                      color: 'var(--text-main)'
                    }}>
                      {provider.title}
                    </div>
                    <div style={{ fontSize: '0.77rem', color: 'var(--text-muted)' }}>
                      {provider.subtitle}
                    </div>
                  </div>
                </div>
                <span style={{
                  fontSize: '0.8rem',
                  color: '#22D3EE',
                  fontWeight: 600,
                  whiteSpace: 'nowrap',
                  marginLeft: '8px'
                }}>
                  {isLoading ? 'Connecting...' : 'Connect →'}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
