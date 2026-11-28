import React from 'react';
import { Dices, Wand2 } from 'lucide-react';
import type { QuickCombo } from '../types/octos';

interface QuickCombosBarProps {
  combos: QuickCombo[];
  onApplyCombo: (combo: QuickCombo) => void;
  onRerollCombos: () => void;
}

export const QuickCombosBar: React.FC<QuickCombosBarProps> = ({
  combos,
  onApplyCombo,
  onRerollCombos
}) => {
  return (
    <div style={{
      width: '100%',
      maxWidth: '1280px',
      margin: '24px auto 0',
      padding: '0 16px'
    }}>
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: '14px',
        flexWrap: 'wrap',
        gap: '8px'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span style={{ fontSize: '1.2rem' }}>✨</span>
          <h3 style={{
            fontSize: '1.1rem',
            color: 'var(--text-main)',
            fontFamily: 'var(--font-display)'
          }}>
            4 Random Combos
          </h3>
          <span style={{
            fontSize: '0.8rem',
            color: 'var(--text-muted)',
            fontFamily: 'var(--font-body)'
          }}>
            (Background, Body, Head, Accessories)
          </span>
        </div>

        <button
          onClick={onRerollCombos}
          className="btn-cartoon btn-neutral"
          style={{
            padding: '7px 14px',
            fontSize: '0.82rem',
            borderRadius: '12px'
          }}
        >
          <Dices size={15} color="#22D3EE" />
          <span>Roll 4 New Combos</span>
        </button>
      </div>

      {/* 4 Sections Grid */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
        gap: '14px'
      }}>
        {combos.map((combo, idx) => (
          <div
            key={combo.id || idx}
            className="glass-card"
            style={{
              padding: '16px',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              position: 'relative',
              overflow: 'hidden',
              borderTop: `4px solid ${combo.color}`
            }}
          >
            <div>
              {/* Header */}
              <div style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                marginBottom: '8px'
              }}>
                <span style={{
                  fontFamily: 'var(--font-display)',
                  fontWeight: 700,
                  fontSize: '0.95rem',
                  color: 'var(--text-main)'
                }}>
                  {combo.title}
                </span>
                <span style={{
                  fontSize: '0.72rem',
                  fontFamily: 'var(--font-display)',
                  fontWeight: 600,
                  color: combo.color,
                  background: 'rgba(6, 16, 32, 0.85)',
                  padding: '2px 8px',
                  borderRadius: '9999px',
                  border: `1px solid ${combo.color}`
                }}>
                  Preset #{idx + 1}
                </span>
              </div>

              {/* Subtitle / Included Traits */}
              <p style={{
                fontSize: '0.82rem',
                color: 'var(--text-muted)',
                marginBottom: '14px',
                lineHeight: 1.3
              }}>
                {combo.subtitle}
              </p>
            </div>

            {/* Apply Button */}
            <button
              onClick={() => onApplyCombo(combo)}
              className="btn-cartoon btn-neutral"
              style={{
                width: '100%',
                padding: '9px 12px',
                fontSize: '0.85rem',
                borderRadius: '14px',
                gap: '6px'
              }}
            >
              <Wand2 size={15} color={combo.color} />
              <span>Apply Combo</span>
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};
