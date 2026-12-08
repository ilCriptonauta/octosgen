import React, { useEffect, useRef, useState } from 'react';
import {
  Wallet,
  ExternalLink,
  CheckCircle2,
  AlertCircle,
  Sparkles,
  ArrowRight,
  Lock,
  LogOut
} from 'lucide-react';
import { useGetLoginInfo } from '@multiversx/sdk-dapp/out/react/loginInfo/useGetLoginInfo';
import { useWallet } from '../context/WalletContext';
import { OOX_OCTOS_MINT_URL } from '../config/multiversx';

interface ReferralLandingPageProps {
  referrerCode: string;
  onContinueToApp: () => void;
}

export const ReferralLandingPage: React.FC<ReferralLandingPageProps> = ({
  referrerCode,
  onContinueToApp
}) => {
  const { isConnected, address, herotag, setIsModalOpen, disconnectWallet } = useWallet();
  const { tokenLogin } = useGetLoginInfo();

  const [status, setStatus] = useState<'idle' | 'registering' | 'linked' | 'local_preview' | 'error'>('idle');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const attemptedKeyRef = useRef<string | null>(null);

  const displayReferrer = referrerCode.startsWith('erd1')
    ? `${referrerCode.slice(0, 8)}...${referrerCode.slice(-6)}`
    : `@${referrerCode.replace(/^@/, '')}`;

  const connectedIdentity = herotag
    ? `@${herotag}`
    : address
      ? `${address.slice(0, 8)}...${address.slice(-6)}`
      : '';

  // Automatically register referral in Supabase as soon as the invited user connects their wallet
  useEffect(() => {
    const nativeAuthToken = tokenLogin?.nativeAuthToken;
    if (!isConnected || !address || !nativeAuthToken) {
      setStatus('idle');
      setErrorMsg(null);
      attemptedKeyRef.current = null;
      return;
    }

    const attemptKey = `${address.toLowerCase()}::${referrerCode.toLowerCase()}`;
    if (attemptedKeyRef.current === attemptKey) return;
    attemptedKeyRef.current = attemptKey;

    setStatus('registering');
    setErrorMsg(null);

    fetch('/api/referral/register', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${nativeAuthToken}`
      },
      body: JSON.stringify({ referrerCode })
    })
      .then(async (res) => {
        const contentType = res.headers.get('content-type') || '';
        if (!contentType.includes('application/json')) {
          // Local Vite dev server does not run Vercel /api serverless functions
          setStatus('local_preview');
          return;
        }
        const json = await res.json().catch(() => ({}));

        if (res.ok) {
          localStorage.removeItem('octos_whale_referrer');
          setStatus('linked');
        } else {
          setStatus('error');
          setErrorMsg(json?.error || 'Could not register referral.');
        }
      })
      .catch(() => {
        setStatus('local_preview');
      });
  }, [isConnected, address, tokenLogin?.nativeAuthToken, referrerCode]);

  const canProceedToMint = isConnected && (status === 'linked' || status === 'local_preview');

  const handleSwitchWallet = async () => {
    await disconnectWallet();
    attemptedKeyRef.current = null;
    setStatus('idle');
    setErrorMsg(null);
    setIsModalOpen(true);
  };

  return (
    <div
      className="view-animate"
      style={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '24px 16px'
      }}
    >
      <div
        className="glass-panel"
        style={{
          maxWidth: '520px',
          width: '100%',
          padding: '30px 26px',
          borderRadius: '28px',
          border: '1.5px solid rgba(45, 212, 191, 0.45)',
          textAlign: 'center',
          boxShadow: '0 22px 54px rgba(2, 6, 23, 0.72), 0 0 36px rgba(45, 212, 191, 0.14)'
        }}
      >
        {/* Top Badge */}
        <div style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: '6px',
          padding: '5px 14px',
          borderRadius: '9999px',
          background: 'rgba(17, 94, 89, 0.45)',
          border: '1px solid rgba(45, 212, 191, 0.55)',
          color: '#99F6E4',
          fontFamily: 'var(--font-display)',
          fontSize: '0.76rem',
          fontWeight: 700,
          marginBottom: '16px'
        }}>
          <Sparkles size={14} color="#2DD4BF" />
          <span>Octos Whale Referral Invite</span>
        </div>

        {/* Mascot Thumbnail */}
        <div style={{
          width: '86px',
          height: '86px',
          margin: '0 auto 14px',
          borderRadius: '20px',
          overflow: 'hidden',
          border: '2px solid rgba(45, 212, 191, 0.6)',
          boxShadow: '0 10px 26px rgba(2, 6, 23, 0.6)'
        }}>
          <img
            src="/roles/whale.jpg"
            alt="Octos Whale Invite"
            style={{ width: '100%', height: '100%', objectFit: 'cover' }}
          />
        </div>

        <h1 style={{
          fontFamily: 'var(--font-display)',
          fontSize: '1.5rem',
          fontWeight: 800,
          color: 'var(--text-main)',
          margin: '0 0 6px 0'
        }}>
          Invited by <span style={{ color: '#2DD4BF' }}>{displayReferrer}</span>
        </h1>

        <p style={{
          fontSize: '0.86rem',
          color: 'var(--text-muted)',
          margin: '0 0 20px 0',
          lineHeight: 1.5
        }}>
          Complete Step 1 to link your wallet to this Whale referral, then mint your Octo on <strong style={{ color: '#67E8F9' }}>OOX</strong>.
        </p>

        {/* Explicit 2-Step Tracker */}
        <div style={{
          display: 'flex',
          flexDirection: 'column',
          gap: '10px',
          textAlign: 'left',
          marginBottom: '20px'
        }}>
          {/* STEP 1: Connect & Register Wallet */}
          <div style={{
            padding: '12px 14px',
            borderRadius: '16px',
            background: isConnected ? 'rgba(16, 185, 129, 0.12)' : 'rgba(6, 16, 32, 0.85)',
            border: `1.5px solid ${
              status === 'error'
                ? 'rgba(251, 113, 133, 0.55)'
                : isConnected
                  ? 'rgba(45, 212, 191, 0.5)'
                  : 'rgba(56, 189, 248, 0.38)'
            }`
          }}>
            <div style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '8px'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                {status === 'linked' ? (
                  <CheckCircle2 size={18} color="#2DD4BF" />
                ) : status === 'error' ? (
                  <AlertCircle size={18} color="#FB7185" />
                ) : (
                  <span style={{
                    width: '20px',
                    height: '20px',
                    borderRadius: '50%',
                    background: 'rgba(34, 211, 238, 0.2)',
                    border: '1px solid #22D3EE',
                    color: '#67E8F9',
                    fontSize: '0.72rem',
                    fontWeight: 800,
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center'
                  }}>
                    1
                  </span>
                )}
                <span style={{
                  fontFamily: 'var(--font-display)',
                  fontWeight: 700,
                  fontSize: '0.86rem',
                  color: 'var(--text-main)'
                }}>
                  {!isConnected
                    ? 'Connect MultiversX Wallet'
                    : status === 'registering'
                      ? 'Linking wallet to referral...'
                      : status === 'linked'
                        ? `Referral Linked (${connectedIdentity})`
                        : status === 'local_preview'
                          ? `Connected as ${connectedIdentity}`
                          : `Connected as ${connectedIdentity}`}
                </span>
              </div>

              {isConnected && (
                <button
                  type="button"
                  onClick={handleSwitchWallet}
                  title="Disconnect and switch wallet"
                  style={{
                    background: 'rgba(15, 34, 62, 0.85)',
                    border: '1px solid rgba(56, 189, 248, 0.25)',
                    borderRadius: '8px',
                    padding: '4px 8px',
                    fontSize: '0.7rem',
                    color: '#7DD3FC',
                    cursor: 'pointer',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '4px'
                  }}
                >
                  <LogOut size={11} />
                  <span>Switch</span>
                </button>
              )}
            </div>

            {status === 'error' && errorMsg && (
              <div style={{ fontSize: '0.76rem', color: '#FDA4AF', marginTop: '6px' }}>
                {errorMsg}
              </div>
            )}

            {status === 'local_preview' && (
              <div style={{ fontSize: '0.74rem', color: '#FDE68A', marginTop: '6px' }}>
                Local Vite preview: referral registration runs on Vercel production (/api/referral/register).
              </div>
            )}

            {!isConnected && (
              <button
                type="button"
                onClick={() => setIsModalOpen(true)}
                className="btn-cartoon btn-primary"
                style={{ width: '100%', padding: '12px 16px', fontSize: '0.94rem', marginTop: '10px' }}
              >
                <Wallet size={17} />
                <span>Connect Wallet to Activate Referral</span>
              </button>
            )}
          </div>

          {/* STEP 2: Mint OCTOS Now on OOX (unlocked ONLY after Step 1 succeeds) */}
          <div style={{
            padding: '12px 14px',
            borderRadius: '16px',
            background: canProceedToMint ? 'rgba(6, 16, 32, 0.88)' : 'rgba(6, 16, 32, 0.48)',
            border: `1.5px solid ${canProceedToMint ? 'rgba(45, 212, 191, 0.45)' : 'rgba(56, 189, 248, 0.14)'}`,
            opacity: canProceedToMint ? 1 : 0.6
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '10px' }}>
              {canProceedToMint ? (
                <span style={{
                  width: '20px',
                  height: '20px',
                  borderRadius: '50%',
                  background: 'rgba(45, 212, 191, 0.25)',
                  border: '1px solid #2DD4BF',
                  color: '#5EEAD4',
                  fontSize: '0.72rem',
                  fontWeight: 800,
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}>
                  2
                </span>
              ) : (
                <Lock size={15} color="#64748B" />
              )}
              <span style={{
                fontFamily: 'var(--font-display)',
                fontWeight: 700,
                fontSize: '0.86rem',
                color: canProceedToMint ? 'var(--text-main)' : 'var(--text-muted)'
              }}>
                Proceed to OOX Mint
              </span>
            </div>

            {canProceedToMint ? (
              <a
                href={OOX_OCTOS_MINT_URL}
                className="btn-cartoon btn-primary"
                style={{ width: '100%', padding: '13px 18px', fontSize: '0.98rem' }}
              >
                <span>Mint OCTOS Now</span>
                <ExternalLink size={17} />
              </a>
            ) : (
              <button
                type="button"
                disabled
                className="btn-cartoon btn-neutral"
                style={{
                  width: '100%',
                  padding: '12px 16px',
                  fontSize: '0.9rem',
                  opacity: 0.65,
                  cursor: 'not-allowed'
                }}
              >
                <Lock size={15} />
                <span>Mint OCTOS Now</span>
              </button>
            )}
          </div>
        </div>

        {/* Link to Open Generator */}
        <button
          type="button"
          onClick={onContinueToApp}
          style={{
            background: 'none',
            border: 'none',
            color: 'var(--text-muted)',
            fontSize: '0.8rem',
            cursor: 'pointer',
            display: 'inline-flex',
            alignItems: 'center',
            gap: '4px',
            padding: '4px'
          }}
        >
          <span>Open Octos Generator</span>
          <ArrowRight size={13} />
        </button>
      </div>
    </div>
  );
};
