import React, { useRef, useEffect, useState, useMemo } from 'react';
import { Dices, RotateCcw, Download, Sparkles, Layers } from 'lucide-react';
import type { SelectedTraits } from '../types/octos';
import { CATEGORY_CONFIGS } from '../data/traitsData';
import { LAYER_ORDER, renderOctosCanvas } from '../utils/canvasRenderer';

interface OctosCanvasPreviewProps {
  selectedTraits: SelectedTraits;
  onRandomizeAll: () => void;
  onReset: () => void;
  onOpenDownload: () => void;
  onOpenMint: () => void;
}

const PIXEL_PALETTE = [
  '#061224',
  '#0A1D37',
  '#0E2A4F',
  '#0284C7',
  '#22D3EE',
  '#38BDF8',
  '#2DD4BF',
  '#818CF8',
  '#A78BFA',
  '#083344'
];

export const OctosCanvasPreview: React.FC<OctosCanvasPreviewProps> = ({
  selectedTraits,
  onRandomizeAll,
  onReset,
  onOpenDownload,
  onOpenMint
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [isBouncing, setIsBouncing] = useState(false);
  const [isPixelRevealing, setIsPixelRevealing] = useState(true);

  // Generate 12x12 (144) digital ocean pixel tiles for initial materialization
  const pixelTiles = useMemo(() => {
    const gridSize = 12;
    const center = (gridSize - 1) / 2;
    return Array.from({ length: gridSize * gridSize }, (_, i) => {
      const row = Math.floor(i / gridSize);
      const col = i % gridSize;
      // Combine radial distance from center with random jitter for organic pixel assembly
      const dist = Math.hypot(row - center, col - center);
      const pseudoRand = ((i * 73 + row * 19 + col * 31) % 100) / 100;
      const delayMs = Math.round(dist * 35 + pseudoRand * 420);
      const durationMs = Math.round(900 + pseudoRand * 480);
      const color = PIXEL_PALETTE[(i * 7 + row * 3 + col * 5) % PIXEL_PALETTE.length];
      const isGlowing = (i + row + col) % 4 === 0;

      return {
        id: i,
        delayMs,
        durationMs,
        color,
        isGlowing
      };
    });
  }, []);

  // Unmount pixel overlay once initial materialization completes
  useEffect(() => {
    const timer = setTimeout(() => {
      setIsPixelRevealing(false);
    }, 1750);
    return () => clearTimeout(timer);
  }, []);

  // Re-render canvas whenever selectedTraits changes
  useEffect(() => {
    if (canvasRef.current) {
      renderOctosCanvas(canvasRef.current, selectedTraits, 800);
    }
  }, [selectedTraits]);

  const handleRandomize = () => {
    setIsBouncing(true);
    onRandomizeAll();
    setTimeout(() => setIsBouncing(false), 300);
  };

  const handleShareToX = () => {
    const activeTraits = CATEGORY_CONFIGS
      .map(({ id, label }) => {
        const trait = selectedTraits[id];
        if (!trait || trait.isNone) return null;
        return `• ${label}: ${trait.name}`;
      })
      .filter(Boolean)
      .join('\n');

    const tweetText = `I just created my @The_Octos with these traits:\n${activeTraits}`;
    const twitterUrl = `https://x.com/intent/tweet?text=${encodeURIComponent(tweetText)}`;
    window.open(twitterUrl, '_blank', 'noopener,noreferrer');
  };

  const activeTraitsCount = Object.values(selectedTraits).filter((t) => t && !t.isNone).length;

  return (
    <div className="glass-panel" style={{
      padding: '22px',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'space-between',
      position: 'relative',
      maxWidth: '520px',
      margin: '0 auto',
      width: '100%',
      height: '100%',
      flex: 1
    }}>
      {/* Top Info Bar */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        width: '100%',
        marginBottom: '14px',
        padding: '0 4px'
      }}>
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '8px'
        }}>
          <div style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '6px',
            padding: '5px 13px',
            background: 'rgba(14, 34, 64, 0.88)',
            borderRadius: '9999px',
            border: '1.5px solid rgba(34, 211, 238, 0.35)',
            fontFamily: 'var(--font-display)',
            fontSize: '0.82rem',
            fontWeight: 600,
            color: '#67E8F9',
            boxShadow: '0 0 14px rgba(34, 211, 238, 0.14)'
          }}>
            <Layers size={14} color="#22D3EE" />
            <span>{activeTraitsCount} Active Traits</span>
          </div>
        </div>

        {/* Quick Toolbar (Randomize & Reset) */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <button
            onClick={handleRandomize}
            title="Randomize all traits"
            className="btn-cartoon btn-neutral"
            style={{
              padding: '8px 14px',
              fontSize: '0.85rem',
              borderRadius: '14px',
              gap: '6px'
            }}
          >
            <Dices size={16} color="#22D3EE" />
            <span>Random</span>
          </button>
          <button
            onClick={onReset}
            title="Reset to default traits"
            className="btn-cartoon btn-neutral"
            style={{
              padding: '8px 10px',
              borderRadius: '14px',
              color: 'var(--text-muted)'
            }}
          >
            <RotateCcw size={16} />
          </button>
        </div>
      </div>

      {/* Main Preview Box */}
      <div style={{
        position: 'relative',
        width: '100%',
        aspectRatio: '1 / 1',
        maxWidth: '440px',
        borderRadius: '24px',
        overflow: 'hidden',
        background: '#061224',
        boxShadow: '0 16px 40px -6px rgba(2, 6, 23, 0.8), 0 0 28px rgba(34, 211, 238, 0.2)',
        border: '2.5px solid rgba(34, 211, 238, 0.45)',
        transition: 'transform 0.25s cubic-bezier(0.34, 1.56, 0.64, 1), box-shadow 0.25s ease',
        transform: isBouncing ? 'scale(0.96)' : 'scale(1)'
      }}>
        {/* Layered Live Stacking: Supports real PNG/JPG artwork and SVG fallbacks */}
        <div
          className={isPixelRevealing ? 'octo-initial-materialize' : undefined}
          style={{
            position: 'absolute',
            inset: 0,
            width: '100%',
            height: '100%'
          }}
        >
          {LAYER_ORDER.map((cat, index) => {
            const trait = selectedTraits[cat];
            if (!trait || trait.isNone) return null;

            return (
              <div
                key={`${cat}-${trait.id}`}
                className="trait-layer-animate"
                style={{
                  position: 'absolute',
                  inset: 0,
                  width: '100%',
                  height: '100%',
                  zIndex: index + 1,
                  pointerEvents: 'none'
                }}
              >
                {trait.image && (
                  <img
                    src={trait.image}
                    alt={trait.name}
                    style={{
                      position: 'absolute',
                      inset: 0,
                      width: '100%',
                      height: '100%',
                      objectFit: 'cover'
                    }}
                    onError={(e) => {
                      // If image fails, hide it so SVG fallback beneath displays
                      (e.target as HTMLElement).style.display = 'none';
                    }}
                  />
                )}

                {trait.svgData && (
                  <svg
                    viewBox="0 0 500 500"
                    style={{
                      position: 'absolute',
                      inset: 0,
                      width: '100%',
                      height: '100%'
                    }}
                    dangerouslySetInnerHTML={{ __html: trait.svgData }}
                  />
                )}
              </div>
            );
          })}
        </div>

        {/* First-Entry Pixel Mosaic Materialization Overlay */}
        {isPixelRevealing && (
          <div className="pixel-reveal-grid" aria-hidden="true">
            {pixelTiles.map((tile) => (
              <div
                key={tile.id}
                className="pixel-tile"
                style={{
                  backgroundColor: tile.color,
                  border: '0.5px solid rgba(34, 211, 238, 0.22)',
                  boxShadow: tile.isGlowing ? '0 0 10px rgba(34, 211, 238, 0.45)' : undefined,
                  ['--pixel-delay' as string]: `${tile.delayMs}ms`,
                  ['--pixel-duration' as string]: `${tile.durationMs}ms`
                }}
              />
            ))}
          </div>
        )}

        {/* Hidden offscreen canvas for pixel-perfect HD exports */}
        <canvas
          ref={canvasRef}
          style={{
            display: 'none',
            position: 'absolute',
            inset: 0,
            width: '100%',
            height: '100%',
            zIndex: 2
          }}
        />

        {/* Floating live tag */}
        <div style={{
          position: 'absolute',
          bottom: '12px',
          left: '12px',
          background: 'rgba(6, 18, 36, 0.85)',
          backdropFilter: 'blur(10px)',
          padding: '5px 12px',
          borderRadius: '12px',
          border: '1px solid rgba(34, 211, 238, 0.35)',
          fontFamily: 'var(--font-display)',
          fontSize: '0.75rem',
          fontWeight: 600,
          color: '#E0F2FE',
          zIndex: 35,
          display: 'flex',
          alignItems: 'center',
          gap: '7px',
          boxShadow: 'var(--shadow-sm)'
        }}>
          <div className="status-dot-live" />
          <span>Live Preview</span>
        </div>
      </div>

      {/* Main Action Buttons (Download, X Share & Mint) */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        gap: '10px',
        width: '100%',
        marginTop: '18px',
        justifyContent: 'center'
      }}>
        <button
          onClick={onOpenDownload}
          title="Download PNG"
          aria-label="Download PNG"
          className="btn-cartoon btn-neutral"
          style={{
            padding: '13px 18px',
            fontSize: '0.95rem',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}
        >
          <Download size={20} color="#38BDF8" />
        </button>

        <button
          onClick={handleShareToX}
          title="Share on X"
          aria-label="Share on X"
          className="btn-cartoon btn-neutral"
          style={{
            padding: '13px 18px',
            fontSize: '0.95rem',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: '#E0F2FE'
          }}
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
            <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/>
          </svg>
        </button>

        <button
          onClick={onOpenMint}
          className="btn-cartoon btn-primary"
          style={{
            flex: 1,
            padding: '13px 20px',
            fontSize: '1rem',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '8px'
          }}
        >
          <Sparkles size={18} />
          <span>Mint</span>
        </button>
      </div>
    </div>
  );
};
