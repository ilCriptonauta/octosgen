import React from 'react';
import { Play, Pause, Volume2, VolumeX } from 'lucide-react';

interface AmbientAudioPlayerProps {
  isPlaying: boolean;
  isMuted: boolean;
  onTogglePlay: () => void;
  onToggleMute: () => void;
}

export const AmbientAudioPlayer: React.FC<AmbientAudioPlayerProps> = ({
  isPlaying,
  isMuted,
  onTogglePlay,
  onToggleMute
}) => {
  return (
    <div
      className="ocean-audio-pill"
      aria-label="Background music controls: Noon at the Coral Gate"
    >
      {/* Mini Album Cover Art */}
      <div style={{
        position: 'relative',
        width: '28px',
        height: '28px',
        borderRadius: '8px',
        overflow: 'hidden',
        border: '1px solid rgba(34, 211, 238, 0.45)',
        flexShrink: 0,
        background: '#061224'
      }}>
        <img
          src="/audio/noon_at_the_coral_gate.jpg"
          alt="Noon at the Coral Gate"
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'cover'
          }}
        />
      </div>

      {/* Track Title & Equalizer (hidden on narrow mobile screens) */}
      <div className="audio-track-meta">
        <span style={{
          fontFamily: 'var(--font-display)',
          fontSize: '0.76rem',
          fontWeight: 600,
          color: '#E0F2FE',
          lineHeight: 1.15,
          whiteSpace: 'nowrap'
        }}>
          Noon at the Coral Gate
        </span>
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '5px',
          fontSize: '0.66rem',
          color: isPlaying && !isMuted ? '#2DD4BF' : 'var(--text-muted)'
        }}>
          <div className={`audio-eq-bars ${isPlaying && !isMuted ? 'playing' : ''}`} aria-hidden="true">
            <span />
            <span />
            <span />
          </div>
          <span>{isMuted ? 'Muted' : isPlaying ? 'Playing' : 'Paused'}</span>
        </div>
      </div>

      {/* Play / Pause Button */}
      <button
        type="button"
        onClick={onTogglePlay}
        title={isPlaying ? 'Pause music' : 'Play music'}
        aria-label={isPlaying ? 'Pause music' : 'Play music'}
        className="audio-ctrl-btn"
      >
        {isPlaying ? <Pause size={14} /> : <Play size={14} style={{ marginLeft: '1px' }} />}
      </button>

      {/* Mute / Unmute Button */}
      <button
        type="button"
        onClick={onToggleMute}
        title={isMuted ? 'Unmute audio' : 'Mute audio'}
        aria-label={isMuted ? 'Unmute audio' : 'Mute audio'}
        className={`audio-ctrl-btn ${isMuted ? 'muted' : ''}`}
      >
        {isMuted ? <VolumeX size={14} /> : <Volume2 size={14} />}
      </button>
    </div>
  );
};
