import React, { useState } from 'react';
import { Sparkles, ArrowRight, CheckCircle2, HelpCircle, X } from 'lucide-react';
import { useWallet } from '../context/WalletContext';

interface SplashPageProps {
  onStart: () => void;
}

export const SplashPage: React.FC<SplashPageProps> = ({ onStart }) => {
  const { isConnected, isHolder, holderCount } = useWallet();
  const [isHowItWorksOpen, setIsHowItWorksOpen] = useState(false);

  return (
    <div
      className="view-animate"
      style={{
        minHeight: '100vh',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '32px 16px',
        position: 'relative',
        overflow: 'hidden'
      }}
    >
      {/* Background Bioluminescent Ocean Ripples */}
      <div style={{
        position: 'absolute',
        width: '620px',
        height: '620px',
        borderRadius: '50%',
        background: 'radial-gradient(circle, rgba(34, 211, 238, 0.18) 0%, rgba(139, 92, 246, 0.14) 42%, rgba(244, 63, 94, 0.08) 65%, transparent 75%)',
        filter: 'blur(48px)',
        zIndex: 0,
        pointerEvents: 'none'
      }} className="ambient-glow" />

      <div style={{
        position: 'relative',
        zIndex: 1,
        maxWidth: '720px',
        width: '100%',
        textAlign: 'center',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center'
      }}>
        {/* Top Collection Badge */}
        <div style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: '8px',
          padding: '8px 18px',
          background: 'rgba(11, 27, 50, 0.82)',
          backdropFilter: 'blur(12px)',
          border: '1.5px solid rgba(34, 211, 238, 0.35)',
          borderRadius: '9999px',
          boxShadow: '0 4px 20px rgba(34, 211, 238, 0.15)',
          marginBottom: '26px'
        }}>
          <span style={{ fontSize: '1.1rem' }}>🐙</span>
          <span style={{
            fontFamily: 'var(--font-display)',
            fontSize: '0.88rem',
            fontWeight: 600,
            color: '#67E8F9'
          }}>
            Create and Collaborate in Octos Evolution
          </span>
          <Sparkles size={16} color="#22D3EE" />
        </div>

        {/* Mascot Image with Float animation */}
        <div className="mascot-float" style={{
          position: 'relative',
          width: '260px',
          height: '260px',
          marginBottom: '28px',
          filter: 'drop-shadow(0 20px 38px rgba(6, 182, 212, 0.32))'
        }}>
          <img
            src="/assets/octos_mascot.JPG"
            onError={(e) => {
              const target = e.currentTarget;
              if (!target.dataset.triedFallback) {
                target.dataset.triedFallback = 'true';
                target.src = '/assets/octos_mascot.jpg';
              }
            }}
            alt="Octos Mascot"
            style={{
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              borderRadius: '42px',
              border: '3px solid rgba(34, 211, 238, 0.55)',
              boxShadow: 'inset 0 0 20px rgba(34, 211, 238, 0.25)'
            }}
          />
          {/* Cute interactive speech bubble */}
          <div style={{
            position: 'absolute',
            bottom: '-10px',
            right: '-16px',
            background: 'linear-gradient(145deg, rgba(14, 34, 64, 0.96) 0%, rgba(8, 20, 40, 0.98) 100%)',
            padding: '6px 14px',
            borderRadius: '16px',
            boxShadow: 'var(--shadow-md)',
            border: '1.5px solid rgba(34, 211, 238, 0.45)',
            fontFamily: 'var(--font-display)',
            fontSize: '0.85rem',
            fontWeight: 600,
            color: '#67E8F9',
            display: 'flex',
            alignItems: 'center',
            gap: '6px'
          }}>
            <span>Ready to create?</span>
            <span>✨</span>
          </div>
        </div>

        {/* Title */}
        <h1 style={{
          fontSize: 'clamp(2.4rem, 6vw, 3.6rem)',
          lineHeight: 1.15,
          color: 'var(--text-main)',
          marginBottom: '16px',
          textShadow: '0 4px 24px rgba(2, 6, 23, 0.6)'
        }}>
          Octos <span style={{
            background: 'linear-gradient(135deg, #22D3EE 0%, #38BDF8 40%, #A78BFA 75%, #FB7185 100%)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent'
          }}>Generator</span>
        </h1>

        {/* Description */}
        <p style={{
          fontSize: 'clamp(1rem, 2.5vw, 1.2rem)',
          color: 'var(--text-muted)',
          maxWidth: '580px',
          lineHeight: 1.6,
          marginBottom: '18px'
        }}>
          Through the generator you can create new Octos and bring evolution to life through the new Octos Evolution collection. The first collection created by Octos holders!
        </p>

        {/* How works? Trigger */}
        <button
          onClick={() => setIsHowItWorksOpen(true)}
          className="btn-cartoon btn-neutral"
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '8px',
            padding: '8px 18px',
            fontSize: '0.9rem',
            borderRadius: '9999px',
            marginBottom: '32px',
            color: '#67E8F9',
            borderColor: 'rgba(34, 211, 238, 0.35)'
          }}
        >
          <HelpCircle size={16} color="#22D3EE" />
          <span>How works?</span>
        </button>

        {/* Action Buttons */}
        <div style={{
          display: 'flex',
          flexWrap: 'wrap',
          gap: '16px',
          justifyContent: 'center',
          alignItems: 'center',
          marginBottom: '36px'
        }}>
          {/* Main "Let's Create" Button */}
          <button
            onClick={onStart}
            className="btn-cartoon btn-primary"
            style={{
              fontSize: '1.25rem',
              padding: '16px 36px',
              letterSpacing: '0.02em'
            }}
          >
            <span>Let's Create</span>
            <ArrowRight size={22} />
          </button>

          {/* Show verified status badge only if already connected */}
          {isConnected && (
            <div style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '10px',
              padding: '14px 22px',
              background: 'rgba(6, 78, 59, 0.45)',
              backdropFilter: 'blur(10px)',
              borderRadius: '9999px',
              boxShadow: 'var(--shadow-sm)',
              border: '1.5px solid rgba(45, 212, 191, 0.45)'
            }}>
              <CheckCircle2 size={20} color="#2DD4BF" />
              <span style={{
                fontFamily: 'var(--font-display)',
                fontWeight: 600,
                fontSize: '0.95rem',
                color: '#A7F3D0'
              }}>
                {isHolder ? `Verified Holder (${holderCount} Octos)` : 'Wallet Connected'}
              </span>
            </div>
          )}
        </div>


        {/* Splash Footer */}
        <footer style={{
          marginTop: '36px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontSize: '0.82rem',
          color: 'var(--text-muted)',
          fontFamily: 'var(--font-display)',
          letterSpacing: '0.01em'
        }}>
          <span>Powered by <strong style={{ color: '#67E8F9', fontWeight: 600 }}>OnionXLabs</strong> - OOX listing included</span>
        </footer>
      </div>

      {/* How works? Modal */}
      {isHowItWorksOpen && (
        <div
          className="modal-overlay"
          style={{ zIndex: 1000 }}
          onClick={(e) => {
            if (e.target === e.currentTarget) setIsHowItWorksOpen(false);
          }}
        >
          <div
            className="modal-content"
            style={{
              maxWidth: '560px',
              width: '100%',
              padding: '28px',
              position: 'relative',
              maxHeight: '90vh',
              overflowY: 'auto'
            }}
          >
            {/* Modal Header */}
            <div style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              marginBottom: '20px',
              borderBottom: '1px dashed rgba(56, 189, 248, 0.22)',
              paddingBottom: '16px'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <span style={{ fontSize: '1.6rem', lineHeight: 1 }}>🐙</span>
                <div>
                  <h3 style={{
                    fontFamily: 'var(--font-display)',
                    fontSize: '1.25rem',
                    fontWeight: 700,
                    color: 'var(--text-main)',
                    margin: 0
                  }}>
                    How works?
                  </h3>
                  <p style={{
                    fontSize: '0.82rem',
                    color: 'var(--text-muted)',
                    margin: '2px 0 0'
                  }}>
                    The creative mechanics behind Octos Evolution
                  </p>
                </div>
              </div>

              <button
                onClick={() => setIsHowItWorksOpen(false)}
                title="Close"
                aria-label="Close modal"
                className="ocean-close-btn"
              >
                <X size={16} />
              </button>
            </div>

            {/* Dynamics List */}
            <div style={{
              display: 'flex',
              flexDirection: 'column',
              gap: '12px',
              marginBottom: '24px'
            }}>
              <div className="glass-card" style={{
                background: 'rgba(244, 63, 94, 0.12)',
                border: '1px solid rgba(251, 113, 133, 0.28)',
                borderRadius: '16px',
                padding: '14px 16px',
                display: 'flex',
                alignItems: 'flex-start',
                gap: '12px'
              }}>
                <span style={{ fontSize: '1.3rem', lineHeight: 1.2 }}>🎨</span>
                <div>
                  <div style={{
                    fontFamily: 'var(--font-display)',
                    fontWeight: 700,
                    fontSize: '0.92rem',
                    color: '#FDA4AF',
                    marginBottom: '2px'
                  }}>
                    Unlimited Creation & Downloads
                  </div>
                  <div style={{ fontSize: '0.85rem', color: '#FFE4E6', lineHeight: 1.45, opacity: 0.9 }}>
                    You can create unlimited Octos and save high-resolution artwork directly to your computer.
                  </div>
                </div>
              </div>

              <div className="glass-card" style={{
                background: 'rgba(139, 92, 246, 0.12)',
                border: '1px solid rgba(167, 139, 250, 0.28)',
                borderRadius: '16px',
                padding: '14px 16px',
                display: 'flex',
                alignItems: 'flex-start',
                gap: '12px'
              }}>
                <span style={{ fontSize: '1.3rem', lineHeight: 1.2 }}>🧬</span>
                <div>
                  <div style={{
                    fontFamily: 'var(--font-display)',
                    fontWeight: 700,
                    fontSize: '0.92rem',
                    color: '#C4B5FD',
                    marginBottom: '2px'
                  }}>
                    Octos Evolution Collection
                  </div>
                  <div style={{ fontSize: '0.85rem', color: '#EDE9FE', lineHeight: 1.45, opacity: 0.9 }}>
                    Turn your creations into new collectibles and add them to the Octos Evolution collection — the first collection created by Octos holders!
                  </div>
                </div>
              </div>

              <div className="glass-card" style={{
                background: 'rgba(16, 185, 129, 0.12)',
                border: '1px solid rgba(45, 212, 191, 0.28)',
                borderRadius: '16px',
                padding: '14px 16px',
                display: 'flex',
                alignItems: 'flex-start',
                gap: '12px'
              }}>
                <span style={{ fontSize: '1.3rem', lineHeight: 1.2 }}>⚡</span>
                <div>
                  <div style={{
                    fontFamily: 'var(--font-display)',
                    fontWeight: 700,
                    fontSize: '0.92rem',
                    color: '#6EE7B7',
                    marginBottom: '2px'
                  }}>
                    Mint Fee: 0.5 EGLD
                  </div>
                  <div style={{ fontSize: '0.85rem', color: '#D1FAE5', lineHeight: 1.45, opacity: 0.9 }}>
                    Minting your new Octo directly on the MultiversX blockchain costs 0.5 EGLD.
                  </div>
                </div>
              </div>

              <div className="glass-card" style={{
                background: 'rgba(14, 165, 233, 0.12)',
                border: '1px solid rgba(56, 189, 248, 0.28)',
                borderRadius: '16px',
                padding: '14px 16px',
                display: 'flex',
                alignItems: 'flex-start',
                gap: '12px'
              }}>
                <span style={{ fontSize: '1.3rem', lineHeight: 1.2 }}>💎</span>
                <div>
                  <div style={{
                    fontFamily: 'var(--font-display)',
                    fontWeight: 700,
                    fontSize: '0.92rem',
                    color: '#7DD3FC',
                    marginBottom: '2px'
                  }}>
                    Keep or Resell on OOX
                  </div>
                  <div style={{ fontSize: '0.85rem', color: '#E0F2FE', lineHeight: 1.45, opacity: 0.9 }}>
                    You can keep your minted collectible in your wallet or resell it immediately on OOX at whatever price you wish.
                  </div>
                </div>
              </div>
            </div>

            {/* Modal Bottom CTA */}
            <button
              onClick={() => {
                setIsHowItWorksOpen(false);
                onStart();
              }}
              className="btn-cartoon btn-primary"
              style={{
                width: '100%',
                padding: '13px 24px',
                fontSize: '1rem',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '8px'
              }}
            >
              <span>Let's Create</span>
              <ArrowRight size={18} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
