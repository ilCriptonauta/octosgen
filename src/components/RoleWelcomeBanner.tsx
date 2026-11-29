import React from 'react';
import { X, Wallet, Award, ArrowRight } from 'lucide-react';
import { useWallet } from '../context/WalletContext';

interface RoleWelcomeBannerProps {
  onClose: () => void;
  onOpenMyOctos: () => void;
}

interface OceanRoleTier {
  id: 'pufferfish' | 'tuna' | 'shark' | 'whale';
  name: string;
  rangeLabel: string;
  image: string;
  accent: string;
  glow: string;
  badgeBg: string;
  tagline: string;
}

const OCEAN_ROLES: OceanRoleTier[] = [
  {
    id: 'pufferfish',
    name: 'Pufferfish',
    rangeLabel: '< 10 Octos',
    image: '/roles/pufferfish.jpg',
    accent: '#FACC15',
    glow: 'rgba(250, 204, 21, 0.32)',
    badgeBg: 'rgba(133, 77, 14, 0.45)',
    tagline: 'Spiky Reef Explorer — your Octos journey has begun!'
  },
  {
    id: 'tuna',
    name: 'Tuna',
    rangeLabel: '10 – 49 Octos',
    image: '/roles/tuna.jpg',
    accent: '#38BDF8',
    glow: 'rgba(56, 189, 248, 0.35)',
    badgeBg: 'rgba(12, 74, 110, 0.52)',
    tagline: 'Swift Deep Swimmer — building a serious Octos school!'
  },
  {
    id: 'shark',
    name: 'Shark',
    rangeLabel: '50 – 100 Octos',
    image: '/roles/shark.jpg',
    accent: '#A78BFA',
    glow: 'rgba(167, 139, 250, 0.38)',
    badgeBg: 'rgba(76, 29, 149, 0.48)',
    tagline: 'Apex Abyss Predator — feared across the MultiversX ocean!'
  },
  {
    id: 'whale',
    name: 'Whale',
    rangeLabel: '100+ Octos',
    image: '/roles/whale.jpg',
    accent: '#2DD4BF',
    glow: 'rgba(45, 212, 191, 0.42)',
    badgeBg: 'rgba(17, 94, 89, 0.5)',
    tagline: 'Abyssal Leviathan — true ruler of the Octos deep!'
  }
];

function getOceanRoleForCount(count: number): OceanRoleTier {
  if (count > 100) return OCEAN_ROLES[3]; // Whale (> 100)
  if (count >= 50) return OCEAN_ROLES[2]; // Shark (50 - 100)
  if (count >= 10) return OCEAN_ROLES[1]; // Tuna (10 - 49)
  return OCEAN_ROLES[0]; // Pufferfish (< 10)
}

export const RoleWelcomeBanner: React.FC<RoleWelcomeBannerProps> = ({ onClose, onOpenMyOctos }) => {
  const { isConnected, address, herotag, holderCount, isVerifying, setIsModalOpen } = useWallet();

  const activeRole = getOceanRoleForCount(holderCount);

  const shortAddress = address
    ? `${address.slice(0, 8)}...${address.slice(-6)}`
    : '';

  const welcomeIdentity = herotag ? `@${herotag}` : shortAddress;

  return (
    <div
      className="glass-panel view-animate role-welcome-banner"
      style={{
        borderRadius: '24px',
        border: `1.5px solid ${isConnected ? activeRole.accent + '55' : 'rgba(34, 211, 238, 0.26)'}`,
        padding: '18px 22px',
        marginBottom: '24px',
        position: 'relative',
        background: 'linear-gradient(155deg, rgba(12, 30, 56, 0.88) 0%, rgba(6, 16, 34, 0.94) 100%)',
        boxShadow: isConnected
          ? `0 14px 36px rgba(2, 6, 23, 0.55), 0 0 26px ${activeRole.glow.replace(/0\.\d+\)/, '0.14)')}`
          : undefined
      }}
    >
      {/* Close Button */}
      <button
        type="button"
        onClick={onClose}
        title="Close welcome banner"
        aria-label="Close welcome banner"
        className="ocean-close-btn"
        style={{
          position: 'absolute',
          top: '14px',
          right: '14px',
          zIndex: 5
        }}
      >
        <X size={16} />
      </button>

      {isConnected ? (
        <div className="role-welcome-layout">
          {/* Animated Role Illustration Frame */}
          <div
            className="role-avatar-frame"
            style={{
              borderColor: activeRole.accent,
              boxShadow: `0 12px 28px rgba(2, 6, 23, 0.65), 0 0 24px ${activeRole.glow}`
            }}
          >
            <img
              src={activeRole.image}
              alt={`${activeRole.name} role illustration`}
              className="role-avatar-img"
            />
          </div>

          {/* Welcome Message + Octos Count + Role Ladder */}
          <div style={{ flex: 1, minWidth: 0, paddingRight: '34px' }}>
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              flexWrap: 'wrap',
              marginBottom: '6px'
            }}>
              <span style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '5px',
                fontSize: '0.72rem',
                fontFamily: 'var(--font-display)',
                fontWeight: 700,
                letterSpacing: '0.06em',
                textTransform: 'uppercase',
                color: activeRole.accent
              }}>
                <Award size={13} />
                <span>Ocean Holder Role</span>
              </span>

              <span style={{
                padding: '3px 11px',
                borderRadius: '9999px',
                background: activeRole.badgeBg,
                border: `1px solid ${activeRole.accent}88`,
                color: '#F8FAFC',
                fontFamily: 'var(--font-display)',
                fontSize: '0.76rem',
                fontWeight: 700
              }}>
                {isVerifying
                  ? 'Checking Octos...'
                  : `${holderCount} ${holderCount === 1 ? 'Octo' : 'Octos'} Owned`}
              </span>
            </div>

            <h2 style={{
              fontFamily: 'var(--font-display)',
              fontSize: 'clamp(1.22rem, 2.2vw, 1.55rem)',
              fontWeight: 800,
              color: 'var(--text-main)',
              margin: '0 0 4px 0',
              lineHeight: 1.2,
              wordBreak: 'break-word'
            }}>
              Welcome,{' '}
              <span style={{ color: activeRole.accent }}>
                {welcomeIdentity}
              </span>
            </h2>

            <p style={{
              fontSize: '0.86rem',
              color: 'var(--text-muted)',
              margin: '0 0 12px 0'
            }}>
              Your rank is <strong style={{ color: activeRole.accent }}>{activeRole.name}</strong> ({activeRole.rangeLabel}) — {activeRole.tagline}
            </p>

            {/* Unlocked Role Pill + Quick Link to My OCTOS */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
              <div
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                  padding: '5px 12px',
                  borderRadius: '9999px',
                  fontSize: '0.78rem',
                  fontFamily: 'var(--font-display)',
                  fontWeight: 700,
                  background: activeRole.badgeBg,
                  border: `1.5px solid ${activeRole.accent}`,
                  color: '#F8FAFC'
                }}
              >
                <span style={{
                  width: '8px',
                  height: '8px',
                  borderRadius: '50%',
                  background: activeRole.accent
                }} />
                <span>{activeRole.name}</span>
                <span style={{ opacity: 0.8, fontSize: '0.72rem' }}>({activeRole.rangeLabel})</span>
              </div>

              <button
                type="button"
                onClick={onOpenMyOctos}
                className="btn-cartoon btn-neutral"
                style={{
                  padding: '6px 14px',
                  fontSize: '0.8rem',
                  borderRadius: '9999px',
                  gap: '6px',
                  borderColor: 'rgba(34, 211, 238, 0.45)',
                  color: '#67E8F9'
                }}
              >
                <span>View My OCTOS</span>
                <ArrowRight size={14} />
              </button>
            </div>
          </div>
        </div>
      ) : (
        /* Guest / Not Connected State */
        <div className="role-welcome-layout">
          <div
            className="role-avatar-frame"
            style={{
              borderColor: 'rgba(34, 211, 238, 0.55)',
              boxShadow: '0 10px 26px rgba(2, 6, 23, 0.6), 0 0 20px rgba(34, 211, 238, 0.22)'
            }}
          >
            <img
              src="/roles/pufferfish.jpg"
              alt="Octos Ocean Roles"
              className="role-avatar-img"
            />
          </div>

          <div style={{ flex: 1, minWidth: 0, paddingRight: '34px' }}>
            <h2 style={{
              fontFamily: 'var(--font-display)',
              fontSize: 'clamp(1.18rem, 2vw, 1.42rem)',
              fontWeight: 800,
              color: '#67E8F9',
              margin: '0 0 6px 0'
            }}>
              Welcome to Octos Generator!
            </h2>
            <p style={{
              fontSize: '0.86rem',
              color: 'var(--text-muted)',
              margin: '0 0 12px 0'
            }}>
              Connect your MultiversX wallet to reveal your Ocean Holder Role (<strong style={{ color: '#FACC15' }}>Pufferfish</strong>, <strong style={{ color: '#38BDF8' }}>Tuna</strong>, <strong style={{ color: '#A78BFA' }}>Shark</strong>, or <strong style={{ color: '#2DD4BF' }}>Whale</strong>) and unlock exclusive traits based on your Octos.
            </p>
            <button
              type="button"
              onClick={() => setIsModalOpen(true)}
              className="btn-cartoon btn-primary"
              style={{ padding: '9px 18px', fontSize: '0.86rem' }}
            >
              <Wallet size={16} />
              <span>Connect Wallet</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
