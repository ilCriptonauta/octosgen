import React from 'react';
import { Gamepad2, ExternalLink, Sparkles } from 'lucide-react';

const BUBBLES = [
  { left: '8%', size: 10, delay: '0s', duration: '5.5s' },
  { left: '22%', size: 6, delay: '1.4s', duration: '4.6s' },
  { left: '38%', size: 12, delay: '0.6s', duration: '6.2s' },
  { left: '54%', size: 7, delay: '2.1s', duration: '5.1s' },
  { left: '71%', size: 11, delay: '0.9s', duration: '5.8s' },
  { left: '86%', size: 8, delay: '1.8s', duration: '4.9s' },
  { left: '93%', size: 6, delay: '0.3s', duration: '5.4s' }
];

export const OctosRunBanner: React.FC = () => {
  return (
    <a
      href="https://octosrun.vercel.app"
      target="_blank"
      rel="noopener noreferrer"
      className="octos-run-banner"
      aria-label="Play Octos Run - Jump, swim, and collect with your Octo"
    >
      {/* Background Artwork with gentle underwater drift */}
      <img
        src="/octos-run-banner.jpg"
        alt="Octos Run underwater arcade banner"
        className="octos-run-banner-bg"
        loading="lazy"
      />

      {/* Underwater gradient overlay for crisp text legibility while showing artwork */}
      <div className="octos-run-banner-overlay" aria-hidden="true" />

      {/* Sweeping underwater sunlight shimmer */}
      <div className="octos-run-banner-shimmer" aria-hidden="true" />

      {/* Rising animated bubbles */}
      <div className="octos-run-bubbles" aria-hidden="true">
        {BUBBLES.map((b, i) => (
          <span
            key={i}
            className="octos-run-bubble"
            style={{
              left: b.left,
              width: `${b.size}px`,
              height: `${b.size}px`,
              animationDelay: b.delay,
              animationDuration: b.duration
            }}
          />
        ))}
      </div>

      {/* Banner Foreground Content */}
      <div className="octos-run-banner-content">
        <div className="octos-run-banner-text">
          <div className="octos-run-pill">
            <Sparkles size={13} color="#FDE047" />
            <span>ARCADE MINI-GAME</span>
          </div>

          <h3 className="octos-run-title">OCTOS RUN</h3>

          <p className="octos-run-subtitle">
            Jump, swim, and collect with your Octo! Dodge sharks in the deep abyss and climb the leaderboard.
          </p>
        </div>

        <div className="octos-run-cta-wrap">
          <span className="btn-cartoon octos-run-cta-btn">
            <Gamepad2 size={20} />
            <span>Play Octos Run</span>
            <ExternalLink size={16} />
          </span>
        </div>
      </div>
    </a>
  );
};
