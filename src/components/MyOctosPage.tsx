import React, { useState, useMemo, useEffect, useRef, useCallback } from 'react';
import {
  ArrowLeft,
  ExternalLink,
  Search,
  Sparkles,
  Radio,
  Tag,
  Undo2,
  X,
  LayoutGrid,
  GalleryHorizontalEnd,
  ChevronLeft,
  ChevronRight
} from 'lucide-react';
import { useWallet } from '../context/WalletContext';
import { OOX_OCTOS_OG_URL } from '../config/multiversx';
import { ListOnOoxModal } from './ListOnOoxModal';
import { WithdrawFromOoxModal } from './WithdrawFromOoxModal';
import type { WalletNftItem } from '../types/octos';

interface MyOctosPageProps {
  onBackToGenerator: () => void;
}

const BODY_COLOR_FILTERS = [
  { key: 'blue', label: 'Blue', keywords: ['blue'], swatch: '#38BDF8' },
  { key: 'pink', label: 'Pink', keywords: ['pink'], swatch: '#FB7185' },
  { key: 'orange', label: 'Orange', keywords: ['orange'], swatch: '#FB923C' },
  { key: 'green', label: 'Green', keywords: ['green'], swatch: '#34D399' },
  { key: 'purple', label: 'Purple', keywords: ['purple'], swatch: '#A78BFA' },
  { key: 'white', label: 'White', keywords: ['white'], swatch: '#F1F5F9' },
  { key: 'black', label: 'Black', keywords: ['black'], swatch: '#475569' },
  {
    key: 'iris',
    label: 'Iris',
    keywords: ['iris'],
    swatch: 'linear-gradient(135deg, #38BDF8 0%, #E879F9 50%, #FACC15 100%)'
  },
  { key: 'golden', label: 'Golden', keywords: ['golden', 'gold'], swatch: '#FBBF24' }
] as const;

export const MyOctosPage: React.FC<MyOctosPageProps> = ({ onBackToGenerator }) => {
  const { walletNfts, listedCount, isVerifying } = useWallet();
  const [searchQuery, setSearchQuery] = useState('');
  const [filterMode, setFilterMode] = useState<'all' | 'antenna' | 'no-antenna' | 'listed'>('all');
  const [selectedBodyColor, setSelectedBodyColor] = useState<string>('all');
  const [viewMode, setViewMode] = useState<'grid' | 'carousel'>('grid');
  const [carouselIndex, setCarouselIndex] = useState(0);

  const touchStartXRef = useRef<number | null>(null);
  const activeThumbRef = useRef<HTMLButtonElement | null>(null);

  // Detail modal, OOX Listing modal & OOX Withdraw modal state
  const [detailNft, setDetailNft] = useState<WalletNftItem | null>(null);
  const [listingNft, setListingNft] = useState<WalletNftItem | null>(null);
  const [withdrawNft, setWithdrawNft] = useState<WalletNftItem | null>(null);

  const antennaCount = useMemo(
    () => walletNfts.filter((n) => n.hasAntenna).length,
    [walletNfts]
  );

  // Count NFTs per Body color (respecting current Antenna/Classic/Listed tab)
  const colorCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    const baseList = walletNfts.filter((nft) => {
      if (filterMode === 'antenna' && !nft.hasAntenna) return false;
      if (filterMode === 'no-antenna' && nft.hasAntenna) return false;
      if (filterMode === 'listed' && !nft.ooxListing) return false;
      return true;
    });

    for (const color of BODY_COLOR_FILTERS) {
      counts[color.key] = baseList.filter((nft) => {
        const bodyVal = (nft.bodyTrait || '').toLowerCase();
        return color.keywords.some((kw) => bodyVal.includes(kw));
      }).length;
    }

    return counts;
  }, [walletNfts, filterMode]);

  const filteredNfts = useMemo(() => {
    return walletNfts.filter((nft) => {
      if (filterMode === 'antenna' && !nft.hasAntenna) return false;
      if (filterMode === 'no-antenna' && nft.hasAntenna) return false;
      if (filterMode === 'listed' && !nft.ooxListing) return false;

      if (selectedBodyColor !== 'all') {
        const colorDef = BODY_COLOR_FILTERS.find((c) => c.key === selectedBodyColor);
        if (colorDef) {
          const bodyVal = (nft.bodyTrait || '').toLowerCase();
          const matchesColor = colorDef.keywords.some((kw) => bodyVal.includes(kw));
          if (!matchesColor) return false;
        }
      }

      if (!searchQuery.trim()) return true;
      const q = searchQuery.toLowerCase().trim();
      const nameMatch = nft.name.toLowerCase().includes(q) || nft.identifier.toLowerCase().includes(q);
      const attrMatch = nft.attributes.some(
        (a) =>
          (a.value || '').toLowerCase().includes(q) ||
          (a.trait_type || '').toLowerCase().includes(q)
      );
      return nameMatch || attrMatch;
    });
  }, [walletNfts, filterMode, selectedBodyColor, searchQuery]);

  // Keep carousel index valid when filters or search change
  useEffect(() => {
    setCarouselIndex(0);
  }, [filterMode, selectedBodyColor, searchQuery, walletNfts.length]);

  const safeCarouselIndex = filteredNfts.length > 0
    ? Math.min(carouselIndex, filteredNfts.length - 1)
    : 0;

  const goPrevCarousel = useCallback(() => {
    if (filteredNfts.length <= 1) return;
    setCarouselIndex((prev) => (prev - 1 + filteredNfts.length) % filteredNfts.length);
  }, [filteredNfts.length]);

  const goNextCarousel = useCallback(() => {
    if (filteredNfts.length <= 1) return;
    setCarouselIndex((prev) => (prev + 1) % filteredNfts.length);
  }, [filteredNfts.length]);

  // Keyboard arrow navigation in Carousel Mode
  useEffect(() => {
    if (viewMode !== 'carousel' || detailNft || listingNft || withdrawNft) return;
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        goPrevCarousel();
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        goNextCarousel();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [viewMode, detailNft, listingNft, withdrawNft, goPrevCarousel, goNextCarousel]);

  // Auto-center active thumbnail in filmstrip
  useEffect(() => {
    if (viewMode === 'carousel' && activeThumbRef.current) {
      activeThumbRef.current.scrollIntoView({
        behavior: 'smooth',
        inline: 'center',
        block: 'nearest'
      });
    }
  }, [safeCarouselIndex, viewMode]);

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartXRef.current = e.touches[0]?.clientX ?? null;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartXRef.current === null) return;
    const endX = e.changedTouches[0]?.clientX ?? touchStartXRef.current;
    const diff = endX - touchStartXRef.current;
    touchStartXRef.current = null;
    if (Math.abs(diff) > 45) {
      if (diff > 0) goPrevCarousel();
      else goNextCarousel();
    }
  };

  return (
    <div className="view-animate" style={{ width: '100%' }}>
      {/* Top Header Panel */}
      <div
        className="glass-panel"
        style={{
          padding: '22px 24px',
          marginBottom: '24px',
          display: 'flex',
          flexDirection: 'column',
          gap: '16px'
        }}
      >
        <div style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '12px'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '14px', flexWrap: 'wrap' }}>
            <button
              type="button"
              onClick={onBackToGenerator}
              className="btn-cartoon btn-neutral"
              style={{
                padding: '9px 16px',
                fontSize: '0.88rem',
                borderRadius: '14px',
                gap: '8px'
              }}
            >
              <ArrowLeft size={17} color="#22D3EE" />
              <span>Back to Generator</span>
            </button>

            <h2 style={{
              fontFamily: 'var(--font-display)',
              fontSize: '1.45rem',
              color: 'var(--text-main)',
              margin: 0
            }}>
              My OCTOS
            </h2>
          </div>

          <a
            href={OOX_OCTOS_OG_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-cartoon btn-neutral"
            style={{
              padding: '9px 16px',
              fontSize: '0.85rem',
              borderRadius: '14px'
            }}
          >
            <span>View Collection on OOX</span>
            <ExternalLink size={15} color="#22D3EE" />
          </a>
        </div>

        {/* Search & Antenna/Classic Filter Row */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '12px',
          paddingTop: '14px',
          borderTop: '1px solid rgba(56, 189, 248, 0.16)'
        }}>
          {/* Filter Tabs */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
            <button
              type="button"
              onClick={() => setFilterMode('all')}
              className={`tab-btn ${filterMode === 'all' ? 'active' : ''}`}
              style={{ padding: '7px 14px', fontSize: '0.84rem' }}
            >
              <span>All Octos ({walletNfts.length})</span>
            </button>
            <button
              type="button"
              onClick={() => setFilterMode('antenna')}
              className={`tab-btn ${filterMode === 'antenna' ? 'active' : ''}`}
              style={{ padding: '7px 14px', fontSize: '0.84rem' }}
            >
              <Radio size={14} color="#FB7185" />
              <span>With Antenna ({antennaCount})</span>
            </button>
            <button
              type="button"
              onClick={() => setFilterMode('no-antenna')}
              className={`tab-btn ${filterMode === 'no-antenna' ? 'active' : ''}`}
              style={{ padding: '7px 14px', fontSize: '0.84rem' }}
            >
              <span>Classic ({walletNfts.length - antennaCount})</span>
            </button>
            <button
              type="button"
              onClick={() => setFilterMode('listed')}
              className={`tab-btn ${filterMode === 'listed' ? 'active' : ''}`}
              style={{ padding: '7px 14px', fontSize: '0.84rem' }}
            >
              <Tag size={14} color="#FBBF24" />
              <span>Listed on OOX ({listedCount})</span>
            </button>
          </div>

          {/* Search Input & View Mode Switcher */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap', flex: '0 1 auto' }}>
            <div style={{ position: 'relative', minWidth: '220px', flex: '1 1 260px' }}>
              <Search
                size={16}
                color="#67E8F9"
                style={{
                  position: 'absolute',
                  left: '12px',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  pointerEvents: 'none'
                }}
              />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by #number or trait (e.g. Golden)..."
                className="ocean-input"
                style={{
                  padding: '9px 14px 9px 36px',
                  fontSize: '0.85rem',
                  borderRadius: '12px'
                }}
              />
            </div>

            {/* Grid / Carousel Mode Toggle */}
            <div
              role="group"
              aria-label="Gallery view mode"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '4px',
                padding: '4px',
                borderRadius: '14px',
                background: 'rgba(6, 16, 32, 0.85)',
                border: '1px solid rgba(56, 189, 248, 0.24)'
              }}
            >
              <button
                type="button"
                onClick={() => setViewMode('grid')}
                className={`tab-btn ${viewMode === 'grid' ? 'active' : ''}`}
                style={{ padding: '6px 12px', fontSize: '0.8rem', borderRadius: '10px', gap: '6px' }}
                title="Grid View"
              >
                <LayoutGrid size={15} />
                <span>Grid</span>
              </button>
              <button
                type="button"
                onClick={() => setViewMode('carousel')}
                className={`tab-btn ${viewMode === 'carousel' ? 'active' : ''}`}
                style={{ padding: '6px 12px', fontSize: '0.8rem', borderRadius: '10px', gap: '6px' }}
                title="Carousel View"
              >
                <GalleryHorizontalEnd size={15} />
                <span>Carousel</span>
              </button>
            </div>
          </div>
        </div>

        {/* Body Color Filter Pills */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
          flexWrap: 'wrap',
          paddingTop: '12px',
          borderTop: '1px dashed rgba(56, 189, 248, 0.14)'
        }}>
          <span style={{
            fontSize: '0.76rem',
            fontFamily: 'var(--font-display)',
            fontWeight: 600,
            color: 'var(--text-muted)',
            marginRight: '4px'
          }}>
            Body Color:
          </span>

          <button
            type="button"
            onClick={() => setSelectedBodyColor('all')}
            className={`tab-btn ${selectedBodyColor === 'all' ? 'active' : ''}`}
            style={{ padding: '5px 12px', fontSize: '0.78rem' }}
          >
            <span>All Colors</span>
          </button>

          {BODY_COLOR_FILTERS.map((color) => {
            const count = colorCounts[color.key] || 0;
            const isActive = selectedBodyColor === color.key;
            return (
              <button
                key={color.key}
                type="button"
                onClick={() => setSelectedBodyColor(isActive ? 'all' : color.key)}
                className={`tab-btn ${isActive ? 'active' : ''}`}
                style={{
                  padding: '5px 12px',
                  fontSize: '0.78rem',
                  gap: '6px',
                  opacity: count === 0 && !isActive ? 0.45 : 1
                }}
              >
                <span style={{
                  width: '10px',
                  height: '10px',
                  borderRadius: '50%',
                  background: color.swatch,
                  border: '1px solid rgba(255, 255, 255, 0.55)',
                  flexShrink: 0
                }} />
                <span>{color.label}</span>
                <span style={{ fontSize: '0.72rem', opacity: 0.8 }}>({count})</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Loading State */}
      {isVerifying ? (
        <div className="glass-panel" style={{ padding: '48px 24px', textAlign: 'center' }}>
          <div style={{
            fontFamily: 'var(--font-display)',
            fontSize: '1.1rem',
            color: '#67E8F9',
            marginBottom: '6px'
          }}>
            Loading your Octos from MultiversX Mainnet...
          </div>
          <p style={{ fontSize: '0.86rem', color: 'var(--text-muted)' }}>
            Fetching NFT metadata and trait attributes for your wallet.
          </p>
        </div>
      ) : filteredNfts.length === 0 ? (
        <div className="glass-panel" style={{ padding: '48px 24px', textAlign: 'center' }}>
          <div style={{
            fontFamily: 'var(--font-display)',
            fontSize: '1.1rem',
            color: 'var(--text-main)',
            marginBottom: '6px'
          }}>
            No Octos Found
          </div>
          <p style={{ fontSize: '0.86rem', color: 'var(--text-muted)' }}>
            {walletNfts.length === 0
              ? 'Your connected wallet does not hold any OCTOS-b92236 NFTs yet.'
              : 'No Octos in your wallet match the current filters.'}
          </p>
        </div>
      ) : viewMode === 'carousel' ? (
        /* Interactive Carousel Showcase Mode */
        (() => {
          const activeNft = filteredNfts[safeCarouselIndex];
          const prevIndex = (safeCarouselIndex - 1 + filteredNfts.length) % filteredNfts.length;
          const nextIndex = (safeCarouselIndex + 1) % filteredNfts.length;
          const prevNft = filteredNfts.length > 1 ? filteredNfts[prevIndex] : null;
          const nextNft = filteredNfts.length > 2 ? filteredNfts[nextIndex] : null;

          return (
            <div className="glass-panel" style={{ padding: '20px 18px 18px' }}>
              {/* Counter Header */}
              <div style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                marginBottom: '6px',
                padding: '0 8px'
              }}>
                <span style={{
                  fontSize: '0.8rem',
                  color: 'var(--text-muted)',
                  fontFamily: 'var(--font-display)'
                }}>
                  Click card for full traits • Swipe or use ← → keys
                </span>
                <span style={{
                  padding: '4px 12px',
                  borderRadius: '9999px',
                  background: 'rgba(14, 116, 144, 0.35)',
                  border: '1px solid rgba(34, 211, 238, 0.4)',
                  color: '#67E8F9',
                  fontFamily: 'var(--font-display)',
                  fontSize: '0.8rem',
                  fontWeight: 700
                }}>
                  {safeCarouselIndex + 1} / {filteredNfts.length}
                </span>
              </div>

              {/* Carousel Stage */}
              <div
                className="octos-carousel-stage"
                onTouchStart={handleTouchStart}
                onTouchEnd={handleTouchEnd}
              >
                {filteredNfts.length > 1 && (
                  <button
                    type="button"
                    onClick={goPrevCarousel}
                    className="octos-carousel-nav-btn prev"
                    aria-label="Previous Octo"
                  >
                    <ChevronLeft size={22} />
                  </button>
                )}

                {/* Left Side Preview Card */}
                {prevNft && (
                  <div
                    className="glass-card octos-carousel-side"
                    onClick={goPrevCarousel}
                    style={{ padding: '10px', display: 'flex', flexDirection: 'column', gap: '8px' }}
                    title={`Previous: ${prevNft.name}`}
                  >
                    <div style={{
                      width: '100%',
                      aspectRatio: '1 / 1',
                      borderRadius: '14px',
                      overflow: 'hidden',
                      background: '#061224',
                      border: '1px solid rgba(56, 189, 248, 0.2)'
                    }}>
                      <img
                        src={prevNft.thumbnailUrl || prevNft.imageUrl}
                        alt={prevNft.name}
                        style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                      />
                    </div>
                    <div style={{
                      fontFamily: 'var(--font-display)',
                      fontWeight: 600,
                      fontSize: '0.84rem',
                      color: 'var(--text-muted)',
                      textAlign: 'center',
                      whiteSpace: 'nowrap',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis'
                    }}>
                      {prevNft.name}
                    </div>
                  </div>
                )}

                {/* Active Center Showcase Card */}
                <div
                  key={activeNft.identifier}
                  onClick={() => setDetailNft(activeNft)}
                  className="glass-card octos-carousel-active"
                  style={{
                    padding: '16px',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '12px',
                    cursor: 'pointer'
                  }}
                  title="Click to view full Octo details & traits"
                >
                  <div style={{
                    position: 'relative',
                    width: '100%',
                    aspectRatio: '1 / 1',
                    borderRadius: '18px',
                    overflow: 'hidden',
                    background: '#061224',
                    border: '2px solid rgba(34, 211, 238, 0.35)'
                  }}>
                    {activeNft.imageUrl || activeNft.thumbnailUrl ? (
                      <img
                        src={activeNft.imageUrl || activeNft.thumbnailUrl}
                        alt={activeNft.name}
                        style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                      />
                    ) : (
                      <div style={{
                        width: '100%',
                        height: '100%',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: '3rem'
                      }}>
                        🐙
                      </div>
                    )}

                    {activeNft.hasAntenna && (
                      <div style={{
                        position: 'absolute',
                        top: '10px',
                        left: '10px',
                        background: 'rgba(159, 18, 57, 0.9)',
                        backdropFilter: 'blur(6px)',
                        border: '1px solid rgba(251, 113, 133, 0.65)',
                        color: '#FFE4E6',
                        padding: '4px 10px',
                        borderRadius: '9999px',
                        fontSize: '0.72rem',
                        fontFamily: 'var(--font-display)',
                        fontWeight: 600,
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '4px'
                      }}>
                        <Sparkles size={12} />
                        <span>Antenna</span>
                      </div>
                    )}

                    {activeNft.ooxListing && (
                      <div style={{
                        position: 'absolute',
                        top: '10px',
                        right: '10px',
                        background: 'rgba(14, 116, 144, 0.92)',
                        backdropFilter: 'blur(6px)',
                        border: '1px solid rgba(34, 211, 238, 0.7)',
                        color: '#ECFEFF',
                        padding: '4px 10px',
                        borderRadius: '9999px',
                        fontSize: '0.72rem',
                        fontFamily: 'var(--font-display)',
                        fontWeight: 700,
                        boxShadow: '0 2px 10px rgba(2, 6, 23, 0.55)'
                      }}>
                        {activeNft.ooxListing.formattedPrice} {activeNft.ooxListing.paymentToken}
                      </div>
                    )}

                    {activeNft.rarity && (
                      <div style={{ position: 'absolute', bottom: '10px', right: '10px' }}>
                        <span className={`badge-pill badge-${activeNft.rarity.toLowerCase()}`}>
                          {activeNft.rarity}
                        </span>
                      </div>
                    )}
                  </div>

                  <div style={{
                    fontFamily: 'var(--font-display)',
                    fontWeight: 700,
                    fontSize: '1.15rem',
                    color: 'var(--text-main)',
                    textAlign: 'center'
                  }}>
                    {activeNft.name}
                  </div>

                  {activeNft.ooxListing ? (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setWithdrawNft(activeNft);
                      }}
                      className="btn-cartoon btn-peach"
                      style={{
                        width: '100%',
                        padding: '11px 16px',
                        fontSize: '0.9rem',
                        borderRadius: '14px'
                      }}
                    >
                      <Undo2 size={16} />
                      <span>Withdraw</span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setListingNft(activeNft);
                      }}
                      className="btn-cartoon btn-lilac"
                      style={{
                        width: '100%',
                        padding: '11px 16px',
                        fontSize: '0.9rem',
                        borderRadius: '14px'
                      }}
                    >
                      <Tag size={16} />
                      <span>List on OOX</span>
                    </button>
                  )}
                </div>

                {/* Right Side Preview Card */}
                {nextNft && (
                  <div
                    className="glass-card octos-carousel-side"
                    onClick={goNextCarousel}
                    style={{ padding: '10px', display: 'flex', flexDirection: 'column', gap: '8px' }}
                    title={`Next: ${nextNft.name}`}
                  >
                    <div style={{
                      width: '100%',
                      aspectRatio: '1 / 1',
                      borderRadius: '14px',
                      overflow: 'hidden',
                      background: '#061224',
                      border: '1px solid rgba(56, 189, 248, 0.2)'
                    }}>
                      <img
                        src={nextNft.thumbnailUrl || nextNft.imageUrl}
                        alt={nextNft.name}
                        style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                      />
                    </div>
                    <div style={{
                      fontFamily: 'var(--font-display)',
                      fontWeight: 600,
                      fontSize: '0.84rem',
                      color: 'var(--text-muted)',
                      textAlign: 'center',
                      whiteSpace: 'nowrap',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis'
                    }}>
                      {nextNft.name}
                    </div>
                  </div>
                )}

                {filteredNfts.length > 1 && (
                  <button
                    type="button"
                    onClick={goNextCarousel}
                    className="octos-carousel-nav-btn next"
                    aria-label="Next Octo"
                  >
                    <ChevronRight size={22} />
                  </button>
                )}
              </div>

              {/* Scrollable Thumbnail Filmstrip */}
              {filteredNfts.length > 1 && (
                <div
                  className="octos-carousel-filmstrip"
                  style={{
                    marginTop: '14px',
                    borderTop: '1px solid rgba(56, 189, 248, 0.14)',
                    paddingTop: '14px'
                  }}
                >
                  {filteredNfts.map((nft, idx) => {
                    const isActive = idx === safeCarouselIndex;
                    return (
                      <button
                        key={`thumb-${nft.identifier}`}
                        ref={isActive ? activeThumbRef : undefined}
                        type="button"
                        onClick={() => setCarouselIndex(idx)}
                        className={`octos-carousel-thumb ${isActive ? 'active' : ''}`}
                        title={nft.name}
                      >
                        <img
                          src={nft.thumbnailUrl || nft.imageUrl}
                          alt={nft.name}
                          loading="lazy"
                          style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                        />
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })()
      ) : (
        /* Responsive Grid of Wallet Octos (Clean Cards: Image + Name + List on OOX / Withdraw) */
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(215px, 1fr))',
          gap: '18px'
        }}>
          {filteredNfts.map((nft) => (
            <div
              key={nft.identifier}
              onClick={() => setDetailNft(nft)}
              className="glass-card"
              style={{
                padding: '12px',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                gap: '10px',
                cursor: 'pointer'
              }}
              title="Click to view full Octo details & traits"
            >
              {/* Square NFT Image */}
              <div style={{
                position: 'relative',
                width: '100%',
                aspectRatio: '1 / 1',
                borderRadius: '16px',
                overflow: 'hidden',
                background: '#061224',
                border: '1.5px solid rgba(56, 189, 248, 0.22)'
              }}>
                {nft.thumbnailUrl || nft.imageUrl ? (
                  <img
                    src={nft.thumbnailUrl || nft.imageUrl}
                    alt={nft.name}
                    loading="lazy"
                    onError={(e) => {
                      const target = e.currentTarget;
                      if (nft.imageUrl && target.src !== nft.imageUrl) {
                        target.src = nft.imageUrl;
                      }
                    }}
                    style={{
                      width: '100%',
                      height: '100%',
                      objectFit: 'cover'
                    }}
                  />
                ) : (
                  <div style={{
                    width: '100%',
                    height: '100%',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '2.2rem'
                  }}>
                    🐙
                  </div>
                )}

                {/* Antenna Badge if applicable */}
                {nft.hasAntenna && (
                  <div style={{
                    position: 'absolute',
                    top: '8px',
                    left: '8px',
                    background: 'rgba(159, 18, 57, 0.88)',
                    backdropFilter: 'blur(6px)',
                    border: '1px solid rgba(251, 113, 133, 0.6)',
                    color: '#FFE4E6',
                    padding: '3px 9px',
                    borderRadius: '9999px',
                    fontSize: '0.68rem',
                    fontFamily: 'var(--font-display)',
                    fontWeight: 600,
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '4px'
                  }}>
                    <Sparkles size={11} />
                    <span>Antenna</span>
                  </div>
                )}

                {/* Listed on OOX Badge */}
                {nft.ooxListing && (
                  <div style={{
                    position: 'absolute',
                    top: '8px',
                    right: '8px',
                    background: 'rgba(14, 116, 144, 0.9)',
                    backdropFilter: 'blur(6px)',
                    border: '1px solid rgba(34, 211, 238, 0.65)',
                    color: '#ECFEFF',
                    padding: '3px 9px',
                    borderRadius: '9999px',
                    fontSize: '0.68rem',
                    fontFamily: 'var(--font-display)',
                    fontWeight: 700,
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '4px',
                    boxShadow: '0 2px 8px rgba(2, 6, 23, 0.5)'
                  }}>
                    <span>{nft.ooxListing.formattedPrice} {nft.ooxListing.paymentToken}</span>
                  </div>
                )}

                {/* Rarity Pill */}
                {nft.rarity && (
                  <div style={{
                    position: 'absolute',
                    bottom: '8px',
                    right: '8px'
                  }}>
                    <span className={`badge-pill badge-${nft.rarity.toLowerCase()}`}>
                      {nft.rarity}
                    </span>
                  </div>
                )}
              </div>

              {/* NFT Name */}
              <div style={{
                fontFamily: 'var(--font-display)',
                fontWeight: 700,
                fontSize: '0.98rem',
                color: 'var(--text-main)',
                textAlign: 'center',
                whiteSpace: 'nowrap',
                overflow: 'hidden',
                textOverflow: 'ellipsis'
              }}>
                {nft.name}
              </div>

              {/* List on OOX or Withdraw Action Button */}
              {nft.ooxListing ? (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setWithdrawNft(nft);
                  }}
                  className="btn-cartoon btn-peach"
                  style={{
                    width: '100%',
                    padding: '9px 14px',
                    fontSize: '0.84rem',
                    borderRadius: '12px'
                  }}
                >
                  <Undo2 size={15} />
                  <span>Withdraw</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setListingNft(nft);
                  }}
                  className="btn-cartoon btn-lilac"
                  style={{
                    width: '100%',
                    padding: '9px 14px',
                    fontSize: '0.84rem',
                    borderRadius: '12px'
                  }}
                >
                  <Tag size={15} />
                  <span>List on OOX</span>
                </button>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Octo Detail Modal (Image + All Traits + List on OOX button) */}
      {detailNft && (
        <div
          className="modal-overlay"
          style={{ zIndex: 1100 }}
          onClick={() => setDetailNft(null)}
        >
          <div
            className="modal-content"
            onClick={(e) => e.stopPropagation()}
            style={{
              maxWidth: '520px',
              maxHeight: '90vh',
              overflowY: 'auto',
              padding: '24px'
            }}
          >
            {/* Header */}
            <div style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              marginBottom: '16px'
            }}>
              <div>
                <h3 style={{
                  fontFamily: 'var(--font-display)',
                  fontSize: '1.3rem',
                  color: 'var(--text-main)',
                  margin: 0
                }}>
                  {detailNft.name}
                </h3>
                <a
                  href={`https://explorer.multiversx.com/nfts/${detailNft.identifier}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{
                    fontSize: '0.76rem',
                    fontFamily: 'monospace',
                    color: '#67E8F9',
                    textDecoration: 'none',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '4px'
                  }}
                >
                  <span>{detailNft.identifier}</span>
                  <ExternalLink size={12} />
                </a>
              </div>

              <button
                type="button"
                onClick={() => setDetailNft(null)}
                className="ocean-close-btn"
                aria-label="Close detail modal"
              >
                <X size={18} />
              </button>
            </div>

            {/* Large High-Res Image */}
            <div style={{
              position: 'relative',
              width: '100%',
              aspectRatio: '1 / 1',
              maxWidth: '340px',
              margin: '0 auto 18px',
              borderRadius: '20px',
              overflow: 'hidden',
              background: '#061224',
              border: '2px solid rgba(34, 211, 238, 0.4)',
              boxShadow: '0 12px 32px rgba(2, 6, 23, 0.7)'
            }}>
              <img
                src={detailNft.imageUrl || detailNft.thumbnailUrl}
                alt={detailNft.name}
                style={{
                  width: '100%',
                  height: '100%',
                  objectFit: 'cover'
                }}
              />

              {detailNft.hasAntenna && (
                <div style={{
                  position: 'absolute',
                  top: '10px',
                  left: '10px',
                  background: 'rgba(159, 18, 57, 0.9)',
                  border: '1px solid rgba(251, 113, 133, 0.65)',
                  color: '#FFE4E6',
                  padding: '4px 11px',
                  borderRadius: '9999px',
                  fontSize: '0.74rem',
                  fontFamily: 'var(--font-display)',
                  fontWeight: 600,
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '5px'
                }}>
                  <Sparkles size={12} />
                  <span>Antenna</span>
                </div>
              )}

              {detailNft.rarity && (
                <div style={{ position: 'absolute', bottom: '10px', right: '10px' }}>
                  <span className={`badge-pill badge-${detailNft.rarity.toLowerCase()}`}>
                    {detailNft.rarity}
                  </span>
                </div>
              )}
            </div>

            {/* Traits Grid */}
            <div style={{ marginBottom: '20px' }}>
              <div style={{
                fontFamily: 'var(--font-display)',
                fontSize: '0.86rem',
                fontWeight: 600,
                color: '#7DD3FC',
                marginBottom: '10px'
              }}>
                Traits & Attributes
              </div>

              <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 1fr))',
                gap: '8px'
              }}>
                {detailNft.attributes
                  .filter(
                    (a) =>
                      a.value &&
                      a.value.toUpperCase() !== 'NONE' &&
                      (a.trait_type || '').toLowerCase() !== 'rarity'
                  )
                  .map((attr, idx) => (
                    <div
                      key={`${detailNft.identifier}-modal-attr-${idx}`}
                      style={{
                        padding: '9px 12px',
                        borderRadius: '12px',
                        background: 'rgba(6, 16, 32, 0.85)',
                        border: '1px solid rgba(56, 189, 248, 0.2)'
                      }}
                    >
                      <div style={{
                        fontSize: '0.68rem',
                        color: '#67E8F9',
                        textTransform: 'uppercase',
                        letterSpacing: '0.04em',
                        marginBottom: '2px'
                      }}>
                        {attr.trait_type}
                      </div>
                      <div style={{
                        fontSize: '0.84rem',
                        fontWeight: 600,
                        color: 'var(--text-main)'
                      }}>
                        {attr.value}
                      </div>
                    </div>
                  ))}
              </div>
            </div>

            {/* OOX Active Listing Banner in Detail Modal */}
            {detailNft.ooxListing && (
              <div style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '10px',
                padding: '10px 14px',
                borderRadius: '14px',
                background: 'rgba(14, 116, 144, 0.28)',
                border: '1px solid rgba(34, 211, 238, 0.45)',
                marginBottom: '16px',
                flexWrap: 'wrap'
              }}>
                <span style={{ fontSize: '0.82rem', color: '#CFFAFE', fontWeight: 600 }}>
                  Listed on OOX for{' '}
                  <strong style={{ color: '#67E8F9' }}>
                    {detailNft.ooxListing.formattedPrice} {detailNft.ooxListing.paymentToken}
                  </strong>
                </span>
                <span style={{ fontSize: '0.74rem', fontFamily: 'monospace', color: '#7DD3FC' }}>
                  Auction #{detailNft.ooxListing.auctionId}
                </span>
              </div>
            )}

            {/* Actions */}
            <div style={{ display: 'flex', gap: '10px' }}>
              {detailNft.ooxListing ? (
                <button
                  type="button"
                  onClick={() => {
                    const target = detailNft;
                    setDetailNft(null);
                    setWithdrawNft(target);
                  }}
                  className="btn-cartoon btn-peach"
                  style={{ flex: 1, padding: '12px 18px', fontSize: '0.94rem' }}
                >
                  <Undo2 size={17} />
                  <span>Withdraw from OOX</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    const target = detailNft;
                    setDetailNft(null);
                    setListingNft(target);
                  }}
                  className="btn-cartoon btn-lilac"
                  style={{ flex: 1, padding: '12px 18px', fontSize: '0.94rem' }}
                >
                  <Tag size={17} />
                  <span>List on OOX</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => setDetailNft(null)}
                className="btn-cartoon btn-neutral"
                style={{ padding: '12px 18px', fontSize: '0.9rem' }}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* OOX Marketplace Listing Modal (via @oox-marketplace/sdk-core) */}
      <ListOnOoxModal
        nft={listingNft}
        onClose={() => setListingNft(null)}
      />

      {/* OOX Marketplace Withdraw Modal (via @oox-marketplace/sdk-core) */}
      <WithdrawFromOoxModal
        nft={withdrawNft}
        onClose={() => setWithdrawNft(null)}
      />
    </div>
  );
};
