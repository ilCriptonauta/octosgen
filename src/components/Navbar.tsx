import React, { useState, useRef, useEffect } from 'react';
import { createPortal } from 'react-dom';
import {
  Wallet,
  Home,
  LogOut,
  CheckCircle,
  ShieldAlert,
  ChevronDown,
  X,
  Copy,
  Check,
  ExternalLink,
  ShieldCheck
} from 'lucide-react';
import { useWallet } from '../context/WalletContext';
import { ADMIN_WALLET_ADDRESS } from '../config/multiversx';
import { AmbientAudioPlayer, type AudioControlsProps } from './AmbientAudioPlayer';

interface NavbarProps {
  onGoHome: () => void;
  onOpenMyOctos?: () => void;
  onOpenAdminPanel?: () => void;
  audioControls?: AudioControlsProps;
}

export const Navbar: React.FC<NavbarProps> = ({
  onGoHome,
  onOpenMyOctos,
  onOpenAdminPanel,
  audioControls
}) => {
  const {
    isConnected,
    address,
    isHolder,
    holderCount,
    isVerifying,
    disconnectWallet,
    setIsModalOpen
  } = useWallet();

  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const menuWrapperRef = useRef<HTMLDivElement | null>(null);

  const formatAddress = (addr: string | null) => {
    if (!addr) return '';
    return `${addr.slice(0, 6)}...${addr.slice(-4)}`;
  };

  const handleCopyAddress = () => {
    if (!address) return;
    navigator.clipboard?.writeText(address);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  // Close menu if wallet disconnects
  useEffect(() => {
    if (!isConnected) {
      setIsMenuOpen(false);
    }
  }, [isConnected]);

  // Close desktop dropdown when clicking outside or pressing Escape
  useEffect(() => {
    if (!isMenuOpen) return;

    const handleClickOutside = (e: MouseEvent) => {
      // Only close via outside click on desktop (mobile drawer has its own backdrop)
      if (window.innerWidth >= 768) {
        if (menuWrapperRef.current && !menuWrapperRef.current.contains(e.target as Node)) {
          setIsMenuOpen(false);
        }
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsMenuOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isMenuOpen]);

  // Shared menu content rendered inside both Desktop Dropdown and Mobile Side Drawer
  const renderMenuBody = () => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
      {isConnected ? (
        <>
          {/* Holder Status Badge (click to open My Octos page) */}
          <button
            type="button"
            disabled={!isHolder || isVerifying}
            onClick={() => {
              setIsMenuOpen(false);
              onOpenMyOctos?.();
            }}
            title={isHolder ? 'View all your Octos in wallet' : undefined}
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '8px',
              width: '100%',
              padding: '10px 14px',
              borderRadius: '14px',
              background: isHolder ? 'rgba(6, 78, 59, 0.5)' : 'rgba(120, 53, 15, 0.5)',
              border: `1.5px solid ${isHolder ? 'rgba(45, 212, 191, 0.45)' : 'rgba(251, 191, 36, 0.45)'}`,
              color: isHolder ? '#A7F3D0' : '#FDE68A',
              fontFamily: 'var(--font-display)',
              fontSize: '0.84rem',
              fontWeight: 600,
              cursor: isHolder && !isVerifying ? 'pointer' : 'default',
              textAlign: 'left',
              transition: 'transform 0.18s ease, border-color 0.18s ease'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              {isVerifying ? (
                <span>Verifying OG...</span>
              ) : isHolder ? (
                <>
                  <CheckCircle size={16} color="#2DD4BF" />
                  <span>OG Holder ({holderCount})</span>
                </>
              ) : (
                <>
                  <ShieldAlert size={16} color="#FBBF24" />
                  <span>No Octos OG</span>
                </>
              )}
            </div>
            {isHolder && !isVerifying && (
              <span style={{ fontSize: '0.74rem', color: '#6EE7B7', whiteSpace: 'nowrap' }}>
                View all →
              </span>
            )}
          </button>

          {/* Protected Admin Panel shortcut (visible ONLY to authorized admin wallet) */}
          {onOpenAdminPanel && (address || '').toLowerCase() === ADMIN_WALLET_ADDRESS && (
            <button
              type="button"
              onClick={() => {
                setIsMenuOpen(false);
                onOpenAdminPanel();
              }}
              style={{
                width: '100%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '8px',
                padding: '10px 14px',
                borderRadius: '14px',
                background: 'rgba(17, 94, 89, 0.35)',
                border: '1.5px solid rgba(45, 212, 191, 0.5)',
                color: '#99F6E4',
                fontFamily: 'var(--font-display)',
                fontSize: '0.84rem',
                fontWeight: 700,
                cursor: 'pointer',
                textAlign: 'left'
              }}
            >
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
                <ShieldCheck size={16} color="#2DD4BF" />
                <span>Admin Panel (Referrals)</span>
              </span>
              <span style={{ fontSize: '0.74rem', color: '#5EEAD4' }}>Open →</span>
            </button>
          )}

          {/* Connected Wallet Address Box */}
          <div style={{
            padding: '12px 14px',
            background: 'rgba(6, 16, 32, 0.85)',
            borderRadius: '14px',
            border: '1px solid rgba(56, 189, 248, 0.22)',
            display: 'flex',
            flexDirection: 'column',
            gap: '8px'
          }}>
            <div style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between'
            }}>
              <span style={{
                fontSize: '0.72rem',
                color: 'var(--text-muted)',
                fontFamily: 'var(--font-display)',
                textTransform: 'uppercase',
                letterSpacing: '0.04em'
              }}>
                Connected Wallet
              </span>
              <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                <div className="status-dot-live" />
                <span style={{ fontSize: '0.72rem', color: '#2DD4BF', fontWeight: 600 }}>Mainnet</span>
              </div>
            </div>

            <div style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '8px'
            }}>
              <span style={{
                fontSize: '0.86rem',
                fontFamily: 'monospace',
                fontWeight: 600,
                color: '#E0F2FE'
              }}>
                {formatAddress(address)}
              </span>

              <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <button
                  type="button"
                  onClick={handleCopyAddress}
                  title="Copy address"
                  style={{
                    background: 'rgba(15, 34, 62, 0.9)',
                    border: '1px solid rgba(56, 189, 248, 0.25)',
                    borderRadius: '8px',
                    padding: '5px 8px',
                    color: copied ? '#2DD4BF' : '#7DD3FC',
                    cursor: 'pointer',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '4px',
                    fontSize: '0.72rem',
                    fontFamily: 'var(--font-display)'
                  }}
                >
                  {copied ? <Check size={13} /> : <Copy size={13} />}
                  <span>{copied ? 'Copied' : 'Copy'}</span>
                </button>

                {address && (
                  <a
                    href={`https://explorer.multiversx.com/accounts/${address}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    title="View account on MultiversX Explorer"
                    style={{
                      background: 'rgba(15, 34, 62, 0.9)',
                      border: '1px solid rgba(56, 189, 248, 0.25)',
                      borderRadius: '8px',
                      padding: '5px 7px',
                      color: '#7DD3FC',
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center'
                    }}
                  >
                    <ExternalLink size={13} />
                  </a>
                )}
              </div>
            </div>
          </div>
        </>
      ) : null}

      <div style={{
        height: '1px',
        background: 'rgba(56, 189, 248, 0.14)',
        margin: '2px 0'
      }} />

      {/* Navigation Actions */}
      <button
        type="button"
        onClick={() => {
          setIsMenuOpen(false);
          onGoHome();
        }}
        className="nav-menu-action-btn"
      >
        <Home size={17} color="#67E8F9" />
        <span>Back to Home</span>
      </button>

      {isConnected && (
        <button
          type="button"
          onClick={() => {
            setIsMenuOpen(false);
            disconnectWallet();
          }}
          className="nav-menu-action-btn danger"
        >
          <LogOut size={17} />
          <span>Disconnect Wallet</span>
        </button>
      )}
    </div>
  );

  return (
    <header style={{
      position: 'sticky',
      top: 0,
      zIndex: 50,
      background: 'rgba(5, 13, 26, 0.82)',
      backdropFilter: 'blur(20px)',
      WebkitBackdropFilter: 'blur(20px)',
      borderBottom: '1.5px solid rgba(56, 189, 248, 0.18)',
      boxShadow: '0 8px 32px rgba(2, 6, 23, 0.5)',
      padding: '12px 16px'
    }}>
      <div style={{
        maxWidth: '1360px',
        margin: '0 auto',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: '12px'
      }}>
        {/* Brand Logo & Title */}
        <div
          onClick={onGoHome}
          style={{
            display: 'flex',
            alignItems: 'center',
            cursor: 'pointer',
            userSelect: 'none',
            transition: 'transform 0.2s cubic-bezier(0.34, 1.56, 0.64, 1)'
          }}
          onMouseEnter={(e) => (e.currentTarget.style.transform = 'scale(1.02)')}
          onMouseLeave={(e) => (e.currentTarget.style.transform = 'scale(1)')}
        >
          <div>
            <div style={{
              fontFamily: 'var(--font-display)',
              fontWeight: 700,
              fontSize: '1.15rem',
              color: 'var(--text-main)',
              lineHeight: 1.1
            }}>
              Octos <span style={{ color: '#22D3EE' }}>Generator</span>
            </div>
          </div>
        </div>

        {/* Right Controls: Ambient Audio Player + Connect Wallet / Account Menu */}
        <div ref={menuWrapperRef} className="nav-menu-wrapper" style={{ gap: '10px' }}>
          {audioControls && (
            <AmbientAudioPlayer {...audioControls} />
          )}

          {!isConnected ? (
            <button
              type="button"
              onClick={() => setIsModalOpen(true)}
              className="btn-cartoon btn-lilac"
              style={{
                padding: '9px 18px',
                fontSize: '0.9rem',
                borderRadius: '14px'
              }}
            >
              <Wallet size={16} />
              <span>Connect Wallet</span>
            </button>
          ) : (
            <>
              {/* Account Menu Trigger Button (Desktop Dropdown / Mobile Drawer) */}
              <button
                type="button"
                onClick={() => setIsMenuOpen((prev) => !prev)}
                aria-expanded={isMenuOpen}
                aria-label="Open account and navigation menu"
                className="btn-cartoon btn-neutral"
                style={{
                  padding: '8px 14px',
                  borderRadius: '14px',
                  gap: '10px',
                  borderColor: isMenuOpen ? '#22D3EE' : undefined
                }}
              >
                <div className="status-dot-live" />
                <span style={{
                  fontFamily: 'monospace',
                  fontSize: '0.84rem',
                  fontWeight: 600,
                  color: '#E0F2FE'
                }}>
                  {formatAddress(address)}
                </span>
                <ChevronDown
                  size={16}
                  color="#67E8F9"
                  style={{
                    transition: 'transform 0.2s ease',
                    transform: isMenuOpen ? 'rotate(180deg)' : 'rotate(0deg)'
                  }}
                />
              </button>

              {/* Desktop Dropdown Menu (≥ 768px) */}
              {isMenuOpen && (
                <div className="nav-dropdown-panel" role="menu">
                  {renderMenuBody()}
                </div>
              )}
            </>
          )}
        </div>
      </div>

      {/* Mobile Side Drawer (< 768px) rendered via Portal to body so it covers full screen */}
      {isConnected && isMenuOpen && typeof document !== 'undefined' && createPortal(
        <>
          <div
            className="nav-drawer-backdrop"
            onClick={() => setIsMenuOpen(false)}
          />
          <aside className="nav-drawer-panel" role="dialog" aria-label="Navigation menu">
            <div>
              {/* Drawer Header */}
              <div style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                paddingBottom: '16px',
                marginBottom: '16px',
                borderBottom: '1px solid rgba(56, 189, 248, 0.18)'
              }}>
                <div>
                  <div style={{
                    fontFamily: 'var(--font-display)',
                    fontWeight: 700,
                    fontSize: '1.1rem',
                    color: 'var(--text-main)'
                  }}>
                    Octos <span style={{ color: '#22D3EE' }}>Menu</span>
                  </div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                    Account & Navigation
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setIsMenuOpen(false)}
                  className="ocean-close-btn"
                  aria-label="Close drawer"
                >
                  <X size={18} />
                </button>
              </div>

              {/* Drawer Content */}
              {renderMenuBody()}
            </div>

            {/* Drawer Footer */}
            <div style={{
              paddingTop: '14px',
              borderTop: '1px solid rgba(56, 189, 248, 0.14)',
              fontSize: '0.75rem',
              color: 'var(--text-muted)',
              textAlign: 'center',
              fontFamily: 'var(--font-display)'
            }}>
              Octos Generator • MultiversX Mainnet
            </div>
          </aside>
        </>,
        document.body
      )}
    </header>
  );
};
