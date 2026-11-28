import React, { useState, useEffect, useRef } from 'react';
import { Navbar } from './components/Navbar';
import { SplashPage } from './components/SplashPage';
import { OctosCanvasPreview } from './components/OctosCanvasPreview';
import { TraitTabs } from './components/TraitTabs';
import { TraitGrid } from './components/TraitGrid';
import { DownloadModal } from './components/DownloadModal';
import { MintModal } from './components/MintModal';
import { WalletModal } from './components/WalletModal';
import { MyOctosPage } from './components/MyOctosPage';
import { OctosRunBanner } from './components/OctosRunBanner';
import { WalletProvider, useWallet } from './context/WalletContext';
import {
  DEFAULT_SELECTED_TRAITS,
  TRAITS_DATABASE
} from './data/traitsData';
import { getUnlockRuleForTrait, isTraitUnlockedByWallet } from './config/traitUnlockRules';
import { IS_MINT_ENABLED } from './config/multiversx';
import type { SelectedTraits, TraitCategory, TraitItem } from './types/octos';
import { X, HelpCircle } from 'lucide-react';

const OctosAppContent: React.FC = () => {
  const [currentView, setCurrentView] = useState<'splash' | 'generator' | 'my-octos'>('splash');
  const [activeTab, setActiveTab] = useState<TraitCategory>('background');
  const [selectedTraits, setSelectedTraits] = useState<SelectedTraits>(DEFAULT_SELECTED_TRAITS);

  // Modals state
  const [isDownloadOpen, setIsDownloadOpen] = useState(false);
  const [isMintOpen, setIsMintOpen] = useState(false);
  const [showWelcomeBanner, setShowWelcomeBanner] = useState(true);

  // Ambient soundtrack ("Noon at the Coral Gate") state & persistent audio element
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [isMusicPlaying, setIsMusicPlaying] = useState(false);
  const [isMusicMuted, setIsMusicMuted] = useState(false);

  const startAmbientMusic = () => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.volume = 0.38;
    audio.muted = isMusicMuted;
    audio
      .play()
      .then(() => setIsMusicPlaying(true))
      .catch(() => {
        // Autoplay or missing audio file fallback
        setIsMusicPlaying(false);
      });
  };

  const handleTogglePlayMusic = () => {
    const audio = audioRef.current;
    if (!audio) return;
    if (audio.paused) {
      audio.volume = 0.38;
      audio
        .play()
        .then(() => setIsMusicPlaying(true))
        .catch(() => setIsMusicPlaying(false));
    } else {
      audio.pause();
      setIsMusicPlaying(false);
    }
  };

  const handleToggleMuteMusic = () => {
    const audio = audioRef.current;
    const nextMuted = !isMusicMuted;
    setIsMusicMuted(nextMuted);
    if (audio) {
      audio.muted = nextMuted;
    }
  };

  const handleEnterGenerator = () => {
    setCurrentView('generator');
    startAmbientMusic();
  };

  const handleGoHome = () => {
    if (audioRef.current && !audioRef.current.paused) {
      audioRef.current.pause();
      setIsMusicPlaying(false);
    }
    setCurrentView('splash');
  };

  const audioControls = {
    isPlaying: isMusicPlaying,
    isMuted: isMusicMuted,
    onTogglePlay: handleTogglePlayMusic,
    onToggleMute: handleToggleMuteMusic
  };

  const { isConnected, walletAttributes, setIsModalOpen } = useWallet();

  // Automatically revert or switch any selected trait that becomes locked after wallet disconnect or account change
  useEffect(() => {
    setSelectedTraits((prev) => {
      let hasChanges = false;
      const next = { ...prev };
      const categories: TraitCategory[] = ['background', 'back', 'body', 'accessories', 'eyeglasses', 'head', 'front'];

      categories.forEach((cat) => {
        const currentTrait = prev[cat];
        if (!currentTrait) return;
        const rule = getUnlockRuleForTrait(currentTrait.id);
        if (!rule) return;

        const isStillUnlocked = isConnected && isTraitUnlockedByWallet(currentTrait.id, walletAttributes);
        if (!isStillUnlocked) {
          // Find the first unlocked trait in this category for the current user, or fall back to default for preview
          const firstUnlocked = (TRAITS_DATABASE[cat] || []).find((t) =>
            isConnected ? isTraitUnlockedByWallet(t.id, walletAttributes) : !getUnlockRuleForTrait(t.id)
          );
          const fallbackTrait = firstUnlocked || DEFAULT_SELECTED_TRAITS[cat];
          if (fallbackTrait && fallbackTrait.id !== currentTrait.id) {
            next[cat] = fallbackTrait;
            hasChanges = true;
          }
        }
      });

      return hasChanges ? next : prev;
    });
  }, [isConnected, walletAttributes]);

  // Select a trait
  const handleSelectTrait = (trait: TraitItem) => {
    setSelectedTraits((prev) => ({
      ...prev,
      [trait.category]: trait
    }));
  };

  // Randomize all 7 categories (only selecting unlocked traits)
  const handleRandomizeAll = () => {
    const categories: TraitCategory[] = ['background', 'back', 'body', 'accessories', 'eyeglasses', 'head', 'front'];
    const newTraits: Partial<SelectedTraits> = {};

    categories.forEach((cat) => {
      const list = (TRAITS_DATABASE[cat] || []).filter((t) =>
        isConnected ? isTraitUnlockedByWallet(t.id, walletAttributes) : !getUnlockRuleForTrait(t.id)
      );
      if (list.length > 0) {
        const randomIndex = Math.floor(Math.random() * list.length);
        newTraits[cat] = list[randomIndex];
      }
    });

    setSelectedTraits((prev) => ({ ...prev, ...(newTraits as SelectedTraits) }));
  };

  // Randomize a single category (only selecting unlocked traits)
  const handleRandomizeCategory = (category: TraitCategory) => {
    const list = (TRAITS_DATABASE[category] || []).filter((t) =>
      isConnected ? isTraitUnlockedByWallet(t.id, walletAttributes) : !getUnlockRuleForTrait(t.id)
    );
    if (list.length > 0) {
      const randomIndex = Math.floor(Math.random() * list.length);
      handleSelectTrait(list[randomIndex]);
    }
  };

  // Reset to default
  const handleReset = () => {
    setSelectedTraits(DEFAULT_SELECTED_TRAITS);
  };


  // Return to generator if wallet disconnects while viewing My Octos page
  useEffect(() => {
    if (!isConnected && currentView === 'my-octos') {
      setCurrentView('generator');
    }
  }, [isConnected, currentView]);

  // Render active view while keeping <audio> persistently mounted across view changes
  const renderCurrentView = () => {
    // Splash Screen view
    if (currentView === 'splash') {
      return (
        <>
          <SplashPage onStart={handleEnterGenerator} />
          <WalletModal />
        </>
      );
    }

    // My Octos Wallet Gallery view
    if (currentView === 'my-octos') {
      return (
        <div className="view-animate" style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
          <Navbar
            onGoHome={handleGoHome}
            onOpenMyOctos={() => setCurrentView('my-octos')}
            audioControls={audioControls}
          />
          <main style={{
            flex: 1,
            maxWidth: '1360px',
            width: '100%',
            margin: '0 auto',
            padding: '24px 16px 60px'
          }}>
            <MyOctosPage onBackToGenerator={() => setCurrentView('generator')} />
          </main>
          <WalletModal />
        </div>
      );
    }

    // Generator Main Page
    return (
      <div className="view-animate" style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
        {/* Navbar */}
        <Navbar
          onGoHome={handleGoHome}
          onOpenMyOctos={() => setCurrentView('my-octos')}
          audioControls={audioControls}
        />

      {/* Main Content Layout */}
      <main style={{
        flex: 1,
        maxWidth: '1360px',
        width: '100%',
        margin: '0 auto',
        padding: '24px 16px 60px'
      }}>
        {/* How It Works & Welcome Banner */}
        {showWelcomeBanner && (
          <div
            className="glass-panel view-animate"
            style={{
              borderRadius: '24px',
              border: '1.5px solid rgba(34, 211, 238, 0.24)',
              padding: '18px 22px',
              marginBottom: '24px',
              position: 'relative',
              background: 'linear-gradient(155deg, rgba(12, 30, 56, 0.85) 0%, rgba(7, 18, 36, 0.9) 100%)'
            }}
          >
            {/* Top Bar with Title, Connect Button, and Close X */}
            <div style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '12px',
              flexWrap: 'wrap'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flex: 1, minWidth: '240px' }}>
                <div style={{
                  width: '40px',
                  height: '40px',
                  borderRadius: '14px',
                  background: 'rgba(34, 211, 238, 0.12)',
                  border: '1px solid rgba(34, 211, 238, 0.3)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '1.35rem',
                  lineHeight: 1,
                  flexShrink: 0
                }}>
                  🐙
                </div>
                <div>
                  <div style={{
                    fontFamily: 'var(--font-display)',
                    fontWeight: 700,
                    fontSize: '1rem',
                    color: '#67E8F9'
                  }}>
                    Welcome to Octos Generator!
                  </div>
                  <div style={{ fontSize: '0.84rem', color: 'var(--text-muted)' }}>
                    Compose your unique Octos in free preview mode. Connect your MultiversX wallet to enable on-chain minting.
                  </div>
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                {!isConnected && (
                  <button
                    onClick={() => setIsModalOpen(true)}
                    className="btn-cartoon btn-primary"
                    style={{ padding: '8px 16px', fontSize: '0.85rem' }}
                  >
                    Connect Wallet
                  </button>
                )}

                <button
                  onClick={() => setShowWelcomeBanner(false)}
                  title="Close banner"
                  aria-label="Close banner"
                  className="ocean-close-btn"
                >
                  <X size={16} />
                </button>
              </div>
            </div>

            {/* "How it works?" section */}
            <div style={{
              marginTop: '14px',
              paddingTop: '14px',
              borderTop: '1px dashed rgba(56, 189, 248, 0.2)'
            }}>
              <div style={{
                fontFamily: 'var(--font-display)',
                fontWeight: 700,
                fontSize: '0.88rem',
                color: 'var(--text-main)',
                marginBottom: '10px',
                display: 'flex',
                alignItems: 'center',
                gap: '6px'
              }}>
                <HelpCircle size={15} color="#22D3EE" />
                <span>How it works?</span>
              </div>

              <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(230px, 1fr))',
                gap: '10px'
              }}>
                <div className="glass-card" style={{
                  background: 'rgba(244, 63, 94, 0.1)',
                  border: '1px solid rgba(251, 113, 133, 0.25)',
                  padding: '11px 14px',
                  borderRadius: '14px',
                  fontSize: '0.82rem',
                  color: '#FFE4E6',
                  display: 'flex',
                  alignItems: 'flex-start',
                  gap: '8px'
                }}>
                  <span style={{ fontSize: '1rem', lineHeight: 1.2 }}>🎨</span>
                  <span>You can create unlimited Octos and save them to your computer.</span>
                </div>

                <div className="glass-card" style={{
                  background: 'rgba(139, 92, 246, 0.1)',
                  border: '1px solid rgba(167, 139, 250, 0.25)',
                  padding: '11px 14px',
                  borderRadius: '14px',
                  fontSize: '0.82rem',
                  color: '#EDE9FE',
                  display: 'flex',
                  alignItems: 'flex-start',
                  gap: '8px'
                }}>
                  <span style={{ fontSize: '1rem', lineHeight: 1.2 }}>🧬</span>
                  <span>Turn your creations into new collectibles and add them to the Octos Evolution collection.</span>
                </div>

                <div className="glass-card" style={{
                  background: 'rgba(16, 185, 129, 0.1)',
                  border: '1px solid rgba(45, 212, 191, 0.25)',
                  padding: '11px 14px',
                  borderRadius: '14px',
                  fontSize: '0.82rem',
                  color: '#D1FAE5',
                  display: 'flex',
                  alignItems: 'flex-start',
                  gap: '8px'
                }}>
                  <span style={{ fontSize: '1rem', lineHeight: 1.2 }}>⚡</span>
                  <span>Minting costs 0.5 EGLD.</span>
                </div>

                <div className="glass-card" style={{
                  background: 'rgba(14, 165, 233, 0.1)',
                  border: '1px solid rgba(56, 189, 248, 0.25)',
                  padding: '11px 14px',
                  borderRadius: '14px',
                  fontSize: '0.82rem',
                  color: '#E0F2FE',
                  display: 'flex',
                  alignItems: 'flex-start',
                  gap: '8px'
                }}>
                  <span style={{ fontSize: '1rem', lineHeight: 1.2 }}>💎</span>
                  <span>You can keep your minted collectible or resell it immediately on OOX at whatever price you wish.</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Responsive Studio Split Layout: Left Preview (Top on Mobile) + Right Traits (Bottom on Mobile) */}
        <div className="generator-studio-grid">
          {/* Left / Upper Frame: Octos Canvas Preview */}
          <section className="studio-preview-column">
            <OctosCanvasPreview
              selectedTraits={selectedTraits}
              onRandomizeAll={handleRandomizeAll}
              onReset={handleReset}
              onOpenDownload={() => setIsDownloadOpen(true)}
              onOpenMint={() => {
                if (!IS_MINT_ENABLED) {
                  setIsMintOpen(true);
                  return;
                }
                if (!isConnected) {
                  setIsModalOpen(true);
                } else {
                  setIsMintOpen(true);
                }
              }}
            />
          </section>

          {/* Right / Lower Frame: 7 Trait Tabs & Active Trait Category Grid */}
          <section className="studio-traits-column">
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 4px', marginBottom: '12px' }}>
              <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1.2rem', color: 'var(--text-main)' }}>
                Choose Your Traits
              </h3>
              <span style={{
                fontSize: '0.8rem',
                color: '#67E8F9',
                background: 'rgba(34, 211, 238, 0.1)',
                border: '1px solid rgba(34, 211, 238, 0.24)',
                padding: '3px 10px',
                borderRadius: '9999px',
                fontFamily: 'var(--font-display)'
              }}>
                7 Categories Available
              </span>
            </div>

            <TraitTabs
              activeTab={activeTab}
              onSelectTab={setActiveTab}
              selectedTraits={selectedTraits}
            />

            {/* Active Trait Category Grid */}
            <TraitGrid
              activeCategory={activeTab}
              selectedTrait={selectedTraits[activeTab]}
              onSelectTrait={handleSelectTrait}
              onRandomizeCategory={handleRandomizeCategory}
            />
          </section>
        </div>

        {/* Animated Octos Run Mini-Game Promo Banner */}
        <OctosRunBanner />
      </main>

      {/* Modals */}
      <DownloadModal
        isOpen={isDownloadOpen}
        onClose={() => setIsDownloadOpen(false)}
        selectedTraits={selectedTraits}
      />

      <MintModal
        isOpen={isMintOpen}
        onClose={() => setIsMintOpen(false)}
        selectedTraits={selectedTraits}
      />

      <WalletModal />
    </div>
    );
  };

  return (
    <>
      <audio
        ref={audioRef}
        loop
        preload="auto"
        onPlay={() => setIsMusicPlaying(true)}
        onPause={() => setIsMusicPlaying(false)}
      >
        <source src="/audio/noon_at_the_coral_gate.mp3" type="audio/mpeg" />
        <source src="/audio/noon_at_the_coral_gate.wav" type="audio/wav" />
        <source src="/audio/noon_at_the_coral_gate.m4a" type="audio/mp4" />
        <source src="/audio/noon_at_the_coral_gate.ogg" type="audio/ogg" />
      </audio>
      {renderCurrentView()}
    </>
  );
};

export default function App() {
  return (
    <WalletProvider>
      <OctosAppContent />
    </WalletProvider>
  );
}
