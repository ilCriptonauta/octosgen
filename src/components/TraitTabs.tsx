import React, { useRef, useEffect } from 'react';
import { CATEGORY_CONFIGS } from '../data/traitsData';
import type { SelectedTraits, TraitCategory } from '../types/octos';

interface TraitTabsProps {
  activeTab: TraitCategory;
  onSelectTab: (category: TraitCategory) => void;
  selectedTraits: SelectedTraits;
}

export const TraitTabs: React.FC<TraitTabsProps> = ({
  activeTab,
  onSelectTab,
  selectedTraits
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);

  // Auto-scroll active tab into view smoothly on mobile
  useEffect(() => {
    if (containerRef.current) {
      const activeElement = containerRef.current.querySelector('.tab-btn.active') as HTMLElement;
      if (activeElement) {
        const containerLeft = containerRef.current.getBoundingClientRect().left;
        const elemLeft = activeElement.getBoundingClientRect().left;
        const offset = elemLeft - containerLeft - 16;
        containerRef.current.scrollBy({ left: offset, behavior: 'smooth' });
      }
    }
  }, [activeTab]);

  return (
    <div style={{
      width: '100%',
      position: 'relative',
      margin: '0 0 14px'
    }}>
      <div
        ref={containerRef}
        className="tabs-scroll-container"
      >
        {CATEGORY_CONFIGS.map((cat) => {
          const isActive = activeTab === cat.id;
          const currentTrait = selectedTraits[cat.id];

          return (
            <button
              key={cat.id}
              onClick={() => onSelectTab(cat.id)}
              className={`tab-btn ${isActive ? 'active' : ''}`}
            >
              <span style={{ fontSize: '1.15rem' }}>{cat.icon}</span>
              <span>{cat.label}</span>
              {currentTrait && !currentTrait.isNone && (
                <div style={{
                  width: '8px',
                  height: '8px',
                  borderRadius: '50%',
                  background: currentTrait.thumbnailColor || '#22D3EE',
                  border: '1.5px solid #E0F2FE',
                  boxShadow: '0 0 8px rgba(34, 211, 238, 0.5)'
                }} />
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
};
