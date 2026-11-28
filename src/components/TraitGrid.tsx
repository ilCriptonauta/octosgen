import React, { useState, useRef, useEffect, useCallback } from 'react';
import { Check, Dices, Ban, ChevronLeft, ChevronRight, Lock, Unlock, X, Wallet, ExternalLink } from 'lucide-react';
import { CATEGORY_CONFIGS, TRAITS_DATABASE } from '../data/traitsData';
import {
  getUnlockRuleForTrait,
  hasPrimeOctoInWallet,
  isTraitUnlockedByWallet,
  type TraitUnlockRule
} from '../config/traitUnlockRules';
import { OOX_OCTOS_OG_URL, OCTOS_OG_COLLECTION_TICKER } from '../config/multiversx';
import { useWallet } from '../context/WalletContext';
import type { TraitCategory, TraitItem } from '../types/octos';

interface TraitGridProps {
  activeCategory: TraitCategory;
  selectedTrait: TraitItem | null;
  onSelectTrait: (trait: TraitItem) => void;
  onRandomizeCategory: (category: TraitCategory) => void;
}

export const TraitGrid: React.FC<TraitGridProps> = ({
  activeCategory,
  selectedTrait,
  onSelectTrait,
  onRandomizeCategory
}) => {
  const categoryConfig = CATEGORY_CONFIGS.find((c) => c.id === activeCategory);
  const traits = TRAITS_DATABASE[activeCategory] || [];
  const { isConnected, walletAttributes, setIsModalOpen } = useWallet();

  const [imageErrors, setImageErrors] = useState<Record<string, boolean>>({});
  const [activeLockedModal, setActiveLockedModal] = useState<{
    trait: TraitItem;
    rule: TraitUnlockRule;
  } | null>(null);
  const scrollerRef = useRef<HTMLDivElement | null>(null);

  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);

  const handleImageError = (traitId: string) => {
    setImageErrors((prev) => ({ ...prev, [traitId]: true }));
  };

  const updateScrollState = useCallback(() => {
    const el = scrollerRef.current;
    if (!el) return;
    const maxScroll = el.scrollWidth - el.clientWidth;
    setCanScrollLeft(el.scrollLeft > 4);
    setCanScrollRight(maxScroll - el.scrollLeft > 4);
    setScrollProgress(maxScroll > 0 ? Math.min(1, Math.max(0, el.scrollLeft / maxScroll)) : 1);
  }, []);

  // Reset or center active trait when switching category
  useEffect(() => {
    const el = scrollerRef.current;
    if (!el) return;

    const selectedEl = el.querySelector('.trait-card.selected') as HTMLElement | null;
    if (selectedEl) {
      const targetLeft = selectedEl.offsetLeft - el.clientWidth / 2 + selectedEl.clientWidth / 2;
      el.scrollTo({ left: Math.max(0, targetLeft), behavior: 'smooth' });
    } else {
      el.scrollTo({ left: 0, behavior: 'smooth' });
    }

    const timer = setTimeout(updateScrollState, 120);
    return () => clearTimeout(timer);
  }, [activeCategory, selectedTrait?.id, updateScrollState]);

  // Attach non-passive wheel listener on desktop so vertical wheel scrolls horizontally
  useEffect(() => {
    const el = scrollerRef.current;
    if (!el) return;

    const onWheel = (e: WheelEvent) => {
      const maxScroll = el.scrollWidth - el.clientWidth;
      if (maxScroll <= 0) return;

      if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) {
        const atStart = el.scrollLeft <= 0 && e.deltaY < 0;
        const atEnd = el.scrollLeft >= maxScroll - 1 && e.deltaY > 0;
        if (!atStart && !atEnd) {
          e.preventDefault();
          el.scrollBy({ left: e.deltaY * 1.35, behavior: 'auto' });
        }
      }
    };

    el.addEventListener('wheel', onWheel, { passive: false });
    window.addEventListener('resize', updateScrollState);
    updateScrollState();

    return () => {
      el.removeEventListener('wheel', onWheel);
      window.removeEventListener('resize', updateScrollState);
    };
  }, [activeCategory, traits.length, updateScrollState]);

  const scrollByStep = (direction: 'left' | 'right') => {
    const el = scrollerRef.current;
    if (!el) return;
    const step = Math.max(240, el.clientWidth * 0.68);
    el.scrollBy({
      left: direction === 'left' ? -step : step,
      behavior: 'smooth'
    });
  };

  return (
    <>
      <div className="glass-panel traits-panel-container" style={{
        padding: '22px',
        width: '100%',
        flex: 1,
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between'
      }}>
        {/* Category Action Bar: Trait Counter + Horizontal Controls + Random Button */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '10px',
          flexWrap: 'wrap',
          marginBottom: '8px'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
            <div style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '8px',
              padding: '5px 12px',
              borderRadius: '9999px',
              background: 'rgba(14, 34, 64, 0.75)',
              border: '1px solid rgba(56, 189, 248, 0.22)',
              fontSize: '0.8rem',
              fontFamily: 'var(--font-display)',
              color: '#7DD3FC'
            }}>
              <span>{traits.length} {traits.length === 1 ? 'Trait' : 'Traits'}</span>
            </div>

            {isConnected && hasPrimeOctoInWallet(walletAttributes) && (
              <div style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '5px',
                padding: '4px 11px',
                borderRadius: '9999px',
                background: 'rgba(180, 83, 9, 0.28)',
                border: '1px solid rgba(251, 191, 36, 0.55)',
                color: '#FDE68A',
                fontSize: '0.75rem',
                fontFamily: 'var(--font-display)',
                fontWeight: 600,
                boxShadow: '0 0 12px rgba(251, 191, 36, 0.18)'
              }}>
                <span>👑 Prime All-Access</span>
              </div>
            )}
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            {/* Horizontal Browse Arrows */}
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
              <button
                type="button"
                onClick={() => scrollByStep('left')}
                disabled={!canScrollLeft}
                title="Scroll left"
                aria-label="Scroll traits left"
                className="carousel-nav-btn"
              >
                <ChevronLeft size={18} />
              </button>
              <button
                type="button"
                onClick={() => scrollByStep('right')}
                disabled={!canScrollRight}
                title="Scroll right"
                aria-label="Scroll traits right"
                className="carousel-nav-btn"
              >
                <ChevronRight size={18} />
              </button>
            </div>

            {/* Randomize this category */}
            <button
              onClick={() => onRandomizeCategory(activeCategory)}
              className="btn-cartoon btn-neutral"
              style={{
                padding: '8px 14px',
                fontSize: '0.82rem',
                borderRadius: '12px',
                gap: '6px'
              }}
            >
              <Dices size={15} color="#22D3EE" />
              <span>Random {categoryConfig?.label}</span>
            </button>
          </div>
        </div>

        {/* Horizontal Traits Carousel */}
        <div className="traits-horizontal-wrapper">
          <div
            key={activeCategory}
            ref={scrollerRef}
            onScroll={updateScrollState}
            className="traits-horizontal-track"
          >
            {traits.map((trait, idx) => {
              const isSelected = selectedTrait?.id === trait.id;
              const hasImageError = imageErrors[trait.id];
              const unlockRule = getUnlockRuleForTrait(trait.id);
              const isUnlocked = isConnected
                ? isTraitUnlockedByWallet(trait.id, walletAttributes)
                : !unlockRule;

              return (
                <div
                  key={trait.id}
                  onClick={() => {
                    if (!isUnlocked && unlockRule) {
                      setActiveLockedModal({ trait, rule: unlockRule });
                      return;
                    }
                    onSelectTrait(trait);
                  }}
                  className={`trait-card ${isSelected ? 'selected' : ''}`}
                  style={{
                    animationDelay: `${Math.min(idx * 18, 180)}ms`,
                    opacity: isUnlocked ? 1 : 0.52,
                    borderColor: !isUnlocked
                      ? 'rgba(251, 191, 36, 0.32)'
                      : undefined
                  }}
                >
                  {/* Trait Thumbnail Frame */}
                  <div style={{
                    position: 'relative',
                    width: '100%',
                    aspectRatio: '1 / 1',
                    borderRadius: '16px',
                    background: trait.isNone
                      ? 'rgba(5, 13, 26, 0.7)'
                      : 'radial-gradient(circle at 50% 35%, rgba(20, 48, 86, 0.75) 0%, rgba(6, 16, 32, 0.92) 100%)',
                    overflow: 'hidden',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    marginBottom: '12px',
                    border: isSelected
                      ? '1px solid rgba(34, 211, 238, 0.45)'
                      : '1px solid rgba(56, 189, 248, 0.14)'
                  }}>
                    {trait.isNone ? (
                      <div style={{
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        gap: '6px',
                        color: 'var(--text-light)'
                      }}>
                        <Ban size={32} />
                        <span style={{ fontSize: '0.78rem', fontFamily: 'var(--font-display)' }}>None</span>
                      </div>
                    ) : trait.image && !hasImageError ? (
                      <img
                        src={trait.image}
                        alt={trait.name}
                        onError={() => handleImageError(trait.id)}
                        style={{
                          width: '100%',
                          height: '100%',
                          objectFit: 'contain'
                        }}
                      />
                    ) : trait.svgData ? (
                      // Vector SVG fallback preview
                      <svg
                        viewBox="0 0 500 500"
                        style={{ width: '100%', height: '100%' }}
                        dangerouslySetInnerHTML={{ __html: trait.svgData }}
                      />
                    ) : (
                      <div style={{
                        width: '40px',
                        height: '40px',
                        borderRadius: '50%',
                        background: trait.thumbnailColor
                      }} />
                    )}

                    {/* Discreet Corner Lock Badge when trait is locked (keeps artwork clearly visible) */}
                    {!isUnlocked && unlockRule && (
                      <div style={{
                        position: 'absolute',
                        top: '8px',
                        right: '8px',
                        width: '28px',
                        height: '28px',
                        borderRadius: '50%',
                        background: 'rgba(6, 16, 32, 0.88)',
                        border: '1.5px solid rgba(251, 191, 36, 0.7)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: '#FDE68A',
                        boxShadow: '0 2px 10px rgba(2, 6, 23, 0.7)'
                      }}>
                        <Lock size={13} />
                      </div>
                    )}

                    {/* Unlocked Holder Badge when special rule is satisfied */}
                    {isUnlocked && unlockRule && (
                      <div style={{
                        position: 'absolute',
                        bottom: '6px',
                        left: '6px',
                        right: '6px',
                        background: 'rgba(6, 78, 59, 0.85)',
                        backdropFilter: 'blur(6px)',
                        border: '1px solid rgba(45, 212, 191, 0.5)',
                        borderRadius: '8px',
                        padding: '3px 6px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: '4px',
                        fontSize: '0.68rem',
                        fontFamily: 'var(--font-display)',
                        fontWeight: 600,
                        color: '#A7F3D0'
                      }}>
                        <Unlock size={11} color="#2DD4BF" />
                        <span>Unlocked</span>
                      </div>
                    )}
                  </div>

                  {/* Selected Bubble Indicator - always stacked above the trait image */}
                  {isSelected && (
                    <div className="trait-check-bubble">
                      <Check size={14} strokeWidth={3} />
                    </div>
                  )}

                  {/* Trait Name */}
                  <div style={{
                    fontFamily: 'var(--font-display)',
                    fontWeight: 600,
                    fontSize: '0.92rem',
                    color: isSelected ? '#67E8F9' : 'var(--text-main)',
                    textAlign: 'center',
                    marginBottom: '8px',
                    whiteSpace: 'nowrap',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    width: '100%'
                  }}>
                    {trait.name}
                  </div>

                  {/* Rarity Pill Badge */}
                  <span className={`badge-pill badge-${trait.rarity.toLowerCase()}`}>
                    {trait.rarity}
                  </span>
                </div>
              );
            })}

            {traits.filter((t) => !t.isNone).length === 0 && (
              <div style={{
                width: '100%',
                padding: '24px 16px',
                background: 'rgba(7, 18, 36, 0.75)',
                border: '2px dashed rgba(56, 189, 248, 0.3)',
                borderRadius: '18px',
                textAlign: 'center'
              }}>
                <p style={{
                  fontFamily: 'var(--font-display)',
                  fontWeight: 600,
                  fontSize: '0.95rem',
                  color: 'var(--text-main)',
                  marginBottom: '4px'
                }}>
                  📁 Awaiting {categoryConfig?.label} Traits
                </p>
                <p style={{
                  fontSize: '0.82rem',
                  color: 'var(--text-muted)'
                }}>
                  Artwork uploaded into <code style={{ background: 'rgba(34, 211, 238, 0.12)', color: '#67E8F9', padding: '2px 6px', borderRadius: '4px' }}>public/traits/{activeCategory}/</code> will appear here automatically.
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Horizontal Progress Bar & Footer Hint */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '14px',
          marginTop: '8px',
          paddingTop: '10px',
          borderTop: '1px solid rgba(56, 189, 248, 0.12)'
        }}>
          <div
            onClick={(e) => {
              const el = scrollerRef.current;
              if (!el) return;
              const rect = e.currentTarget.getBoundingClientRect();
              const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
              el.scrollTo({ left: ratio * (el.scrollWidth - el.clientWidth), behavior: 'smooth' });
            }}
            style={{
              flex: 1,
              height: '6px',
              borderRadius: '9999px',
              background: 'rgba(15, 34, 62, 0.85)',
              overflow: 'hidden',
              cursor: 'pointer',
              border: '1px solid rgba(56, 189, 248, 0.16)'
            }}
            title="Click to jump along the traits list"
          >
            <div style={{
              width: `${Math.max(12, scrollProgress * 100)}%`,
              height: '100%',
              borderRadius: '9999px',
              background: 'linear-gradient(90deg, #22D3EE 0%, #38BDF8 50%, #A78BFA 100%)',
              boxShadow: '0 0 10px rgba(34, 211, 238, 0.45)',
              transition: 'width 0.15s ease-out'
            }} />
          </div>

          <span style={{
            fontSize: '0.75rem',
            color: 'var(--text-muted)',
            fontFamily: 'var(--font-body)',
            whiteSpace: 'nowrap'
          }}>
            Swipe or scroll ↔
          </span>
        </div>
      </div>

      {/* Compact Locked Trait Requirement Modal (Works for ALL rules in TRAIT_UNLOCK_RULES) */}
      {activeLockedModal && (
        <div
          className="modal-overlay"
          style={{ zIndex: 1100 }}
          onClick={() => setActiveLockedModal(null)}
        >
          <div
            className="modal-content"
            onClick={(e) => e.stopPropagation()}
            style={{
              maxWidth: '420px',
              padding: '24px',
              textAlign: 'center'
            }}
          >
            {/* Header Row */}
            <div style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              marginBottom: '14px'
            }}>
              <div style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                padding: '4px 12px',
                borderRadius: '9999px',
                background: 'rgba(251, 191, 36, 0.14)',
                border: '1px solid rgba(251, 191, 36, 0.4)',
                fontSize: '0.76rem',
                fontFamily: 'var(--font-display)',
                fontWeight: 600,
                color: '#FDE68A'
              }}>
                <Lock size={13} color="#FBBF24" />
                <span>Exclusive Holder Trait</span>
              </div>

              <button
                type="button"
                onClick={() => setActiveLockedModal(null)}
                className="ocean-close-btn"
                title="Close"
                aria-label="Close modal"
              >
                <X size={16} />
              </button>
            </div>

            {/* Locked Trait Preview Thumbnail */}
            <div style={{
              position: 'relative',
              width: '96px',
              height: '96px',
              borderRadius: '22px',
              margin: '4px auto 14px',
              overflow: 'hidden',
              border: '2px solid rgba(251, 191, 36, 0.5)',
              boxShadow: '0 0 24px rgba(251, 191, 36, 0.22)',
              background: 'rgba(6, 16, 32, 0.9)'
            }}>
              {activeLockedModal.trait.image && (
                <img
                  src={activeLockedModal.trait.image}
                  alt={activeLockedModal.trait.name}
                  style={{
                    width: '100%',
                    height: '100%',
                    objectFit: 'cover'
                  }}
                />
              )}
            </div>

            {/* Title */}
            <h3 style={{
              fontFamily: 'var(--font-display)',
              fontSize: '1.25rem',
              color: 'var(--text-main)',
              marginBottom: '6px'
            }}>
              {activeLockedModal.trait.name} is Locked
            </h3>

            {/* Two-Part Requirement Card */}
            <div style={{
              background: 'rgba(6, 16, 32, 0.85)',
              border: '1.5px solid rgba(251, 191, 36, 0.3)',
              borderRadius: '18px',
              padding: '14px 16px',
              margin: '14px 0 20px',
              textAlign: 'left',
              display: 'flex',
              flexDirection: 'column',
              gap: '10px'
            }}>
              <div>
                <div style={{
                  fontSize: '0.72rem',
                  fontFamily: 'var(--font-display)',
                  textTransform: 'uppercase',
                  letterSpacing: '0.04em',
                  color: '#FBBF24',
                  marginBottom: '2px'
                }}>
                  Required in Wallet ({OCTOS_OG_COLLECTION_TICKER})
                </div>
                <div style={{
                  fontSize: '0.86rem',
                  color: 'var(--text-main)',
                  lineHeight: 1.4
                }}>
                  {activeLockedModal.rule.walletRequirement.description}
                </div>
              </div>

              <div style={{
                borderTop: '1px dashed rgba(56, 189, 248, 0.18)',
                paddingTop: '8px'
              }}>
                <div style={{
                  fontSize: '0.72rem',
                  fontFamily: 'var(--font-display)',
                  textTransform: 'uppercase',
                  letterSpacing: '0.04em',
                  color: '#67E8F9',
                  marginBottom: '2px'
                }}>
                  Unlocks in Generator
                </div>
                <div style={{
                  fontSize: '0.84rem',
                  color: 'var(--text-muted)',
                  lineHeight: 1.4
                }}>
                  {activeLockedModal.rule.generatorUnlock.description}
                </div>
              </div>
            </div>

            {/* Modal Actions */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {!isConnected ? (
                <button
                  type="button"
                  onClick={() => {
                    setActiveLockedModal(null);
                    setIsModalOpen(true);
                  }}
                  className="btn-cartoon btn-primary"
                  style={{
                    width: '100%',
                    padding: '12px 20px',
                    fontSize: '0.95rem'
                  }}
                >
                  <Wallet size={17} />
                  <span>Connect Wallet to Verify</span>
                </button>
              ) : (
                <a
                  href={OOX_OCTOS_OG_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-cartoon btn-accent"
                  style={{
                    width: '100%',
                    padding: '12px 20px',
                    fontSize: '0.92rem'
                  }}
                >
                  <span>Find on OOX Marketplace</span>
                  <ExternalLink size={16} />
                </a>
              )}

              <button
                type="button"
                onClick={() => setActiveLockedModal(null)}
                className="btn-cartoon btn-neutral"
                style={{
                  width: '100%',
                  padding: '10px 18px',
                  fontSize: '0.88rem'
                }}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
