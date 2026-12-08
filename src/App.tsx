import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Navbar } from './components/Navbar';
import { AUDIO_TRACKS } from './components/AmbientAudioPlayer';
import { SplashPage } from './components/SplashPage';
import { OctosCanvasPreview } from './components/OctosCanvasPreview';
import { TraitTabs } from './components/TraitTabs';
import { TraitGrid } from './components/TraitGrid';
import { DownloadModal } from './components/DownloadModal';
import { MintModal } from './components/MintModal';
import { WalletModal } from './components/WalletModal';
import { MyOctosPage } from './components/MyOctosPage';
import { OctosRunBanner } from './components/OctosRunBanner';
import { RoleWelcomeBanner } from './components/RoleWelcomeBanner';
import { AdminReferralModal } from './components/AdminReferralModal';
import { ReferralLandingPage } from './components/ReferralLandingPage';
import { useGetLoginInfo } from '@multiversx/sdk-dapp/out/react/loginInfo/useGetLoginInfo';
import { WalletProvider, useWallet } from './context/WalletContext';
import {
  DEFAULT_SELECTED_TRAITS,
  TRAITS_DATABASE
} from './data/traitsData';
import { getUnlockRuleForTrait, isTraitUnlockedByWallet } from './config/traitUnlockRules';
import { IS_MINT_ENABLED } from './config/multiversx';
import type { SelectedTraits, TraitCategory, TraitItem } from './types/octos';

const OctosAppContent: React.FC = () => {
  const [incomingRef, setIncomingRef] = useState<string | null>(() => {
    try {
      const ref = new URLSearchParams(window.location.search).get('ref')?.trim();
      return ref || null;
    } catch {
      return null;
    }
  });
  const [currentView, setCurrentView] = useState<'splash' | 'generator' | 'my-octos'>('splash');
  const [activeTab, setActiveTab] = useState<TraitCategory>('background');
  const [selectedTraits, setSelectedTraits] = useState<SelectedTraits>(DEFAULT_SELECTED_TRAITS);

  // Modals state
  const [isDownloadOpen, setIsDownloadOpen] = useState(false);
  const [isMintOpen, setIsMintOpen] = useState(false);
  const [isAdminPanelOpen, setIsAdminPanelOpen] = useState(false);
  const [showWelcomeBanner, setShowWelcomeBanner] = useState(true);

  // Ambient soundtrack playlist ("Noon at the Coral Gate" -> "Weight of the Deep")
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const shouldAutoPlayOnTrackChangeRef = useRef(false);
  const [currentTrackIndex, setCurrentTrackIndex] = useState(0);
  const [isMusicPlaying, setIsMusicPlaying] = useState(false);
  const [isMusicMuted, setIsMusicMuted] = useState(false);

  const activeTrack = AUDIO_TRACKS[currentTrackIndex] || AUDIO_TRACKS[0];

  const startAmbientMusic = () => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.volume = 0.38;
    audio.muted = isMusicMuted;
    audio
      .play()
      .then(() => setIsMusicPlaying(true))
      .catch(() => {
        setIsMusicPlaying(false);
      });
  };

  const handleTogglePlayMusic = useCallback(() => {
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
  }, []);

  const handleToggleMuteMusic = () => {
    const audio = audioRef.current;
    const nextMuted = !isMusicMuted;
    setIsMusicMuted(nextMuted);
    if (audio) {
      audio.muted = nextMuted;
    }
  };

  const handleSelectTrack = (index: number) => {
    if (index === currentTrackIndex) {
      const audio = audioRef.current;
      if (audio && audio.paused) {
        audio.volume = 0.38;
        audio
          .play()
          .then(() => setIsMusicPlaying(true))
          .catch(() => setIsMusicPlaying(false));
      }
      return;
    }
    shouldAutoPlayOnTrackChangeRef.current = true;
    setCurrentTrackIndex(index);
  };

  const handleNextTrack = () => {
    shouldAutoPlayOnTrackChangeRef.current = true;
    setCurrentTrackIndex((prev) => (prev + 1) % AUDIO_TRACKS.length);
  };

  const handleTrackEnded = () => {
    // Automatically advance to the next track in the playlist (Track 1 -> Track 2 -> Track 1...)
    shouldAutoPlayOnTrackChangeRef.current = true;
    setCurrentTrackIndex((prev) => (prev + 1) % AUDIO_TRACKS.length);
  };

  // Load & play whenever track switches via auto-advance or user selection
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.load();
    audio.volume = 0.38;
    audio.muted = isMusicMuted;
    if (shouldAutoPlayOnTrackChangeRef.current) {
      shouldAutoPlayOnTrackChangeRef.current = false;
      audio
        .play()
        .then(() => setIsMusicPlaying(true))
        .catch(() => setIsMusicPlaying(false));
    }
  }, [currentTrackIndex]);

  // Global keyboard shortcut: press "P" to pause/resume music (ignoring text inputs)
  useEffect(() => {
    if (currentView === 'splash') return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable)
      ) {
        return;
      }
      if (e.key === 'p' || e.key === 'P') {
        e.preventDefault();
        handleTogglePlayMusic();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [currentView, handleTogglePlayMusic]);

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
    tracks: AUDIO_TRACKS,
    currentTrackIndex,
    isPlaying: isMusicPlaying,
    isMuted: isMusicMuted,
    onTogglePlay: handleTogglePlayMusic,
    onToggleMute: handleToggleMuteMusic,
    onSelectTrack: handleSelectTrack,
    onNextTrack: handleNextTrack
  };

  const { isConnected, walletAttributes, setIsModalOpen } = useWallet();
  const { tokenLogin } = useGetLoginInfo();

  // Capture incoming ?ref=... parameter from Whale referral links
  useEffect(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      const ref = params.get('ref')?.trim();
      if (ref) {
        localStorage.setItem('octos_whale_referrer', ref);
      }
    } catch {
      // ignore storage/URL errors
    }
  }, []);

  // Automatically register stored Whale referrer on-chain/Supabase once the user connects
  useEffect(() => {
    const nativeAuthToken = tokenLogin?.nativeAuthToken;
    if (!isConnected || !nativeAuthToken) return;
    const storedRef = localStorage.getItem('octos_whale_referrer')?.trim();
    if (!storedRef) return;

    fetch('/api/referral/register', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${nativeAuthToken}`
      },
      body: JSON.stringify({ referrerCode: storedRef })
    })
      .then((res) => {
        if (res.ok || res.status === 400 || res.status === 403 || res.status === 404) {
          localStorage.removeItem('octos_whale_referrer');
        }
      })
      .catch(() => {
        // Retry on next session if offline/local dev
      });
  }, [isConnected, tokenLogin?.nativeAuthToken]);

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
    // Dedicated Referral Landing Gate (?ref=...) -> Connects wallet, registers referral, redirects to OOX Mint
    if (incomingRef) {
      return (
        <>
          <ReferralLandingPage
            referrerCode={incomingRef}
            onContinueToApp={() => {
              setIncomingRef(null);
              try {
                const url = new URL(window.location.href);
                url.searchParams.delete('ref');
                window.history.replaceState({}, '', url.toString());
              } catch {
                // ignore history errors
              }
            }}
          />
          <WalletModal />
        </>
      );
    }

    // Splash Screen view
    if (currentView === 'splash') {
      return (
        <>
          <SplashPage onStart={handleEnterGenerator} />
          <AdminReferralModal
        isOpen={isAdminPanelOpen}
        onClose={() => setIsAdminPanelOpen(false)}
      />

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
            onOpenAdminPanel={() => setIsAdminPanelOpen(true)}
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
          <AdminReferralModal
        isOpen={isAdminPanelOpen}
        onClose={() => setIsAdminPanelOpen(false)}
      />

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
          onOpenAdminPanel={() => setIsAdminPanelOpen(true)}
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
        {/* Dismissible Ocean Holder Role Welcome Banner */}
        {showWelcomeBanner && (
          <RoleWelcomeBanner
            onClose={() => setShowWelcomeBanner(false)}
            onOpenMyOctos={() => setCurrentView('my-octos')}
            onOpenAdminPanel={() => setIsAdminPanelOpen(true)}
          />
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

      <AdminReferralModal
        isOpen={isAdminPanelOpen}
        onClose={() => setIsAdminPanelOpen(false)}
      />

      <WalletModal />
    </div>
    );
  };

  return (
    <>
      <audio
        ref={audioRef}
        src={activeTrack.src}
        preload="auto"
        onPlay={() => setIsMusicPlaying(true)}
        onPause={() => setIsMusicPlaying(false)}
        onEnded={handleTrackEnded}
      />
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
