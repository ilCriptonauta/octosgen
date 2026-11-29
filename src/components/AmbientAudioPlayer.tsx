import React, { useState, useRef, useEffect } from 'react';
import { Play, Pause, Volume2, VolumeX, SkipForward, Music, ChevronDown, Check } from 'lucide-react';

export interface AudioTrack {
  id: string;
  title: string;
  src: string;
  cover?: string;
}

export const AUDIO_TRACKS: AudioTrack[] = [
  {
    id: 'noon-at-the-coral-gate',
    title: 'Noon at the Coral Gate',
    src: '/audio/noon_at_the_coral_gate.mp3',
    cover: '/audio/noon_at_the_coral_gate.jpg'
  },
  {
    id: 'weight-of-the-deep',
    title: 'Weight of the Deep',
    src: '/audio/weight_of_the_deep.mp3'
  }
];

export interface AudioControlsProps {
  tracks: AudioTrack[];
  currentTrackIndex: number;
  isPlaying: boolean;
  isMuted: boolean;
  onTogglePlay: () => void;
  onToggleMute: () => void;
  onSelectTrack: (index: number) => void;
  onNextTrack: () => void;
}

export const AmbientAudioPlayer: React.FC<AudioControlsProps> = ({
  tracks,
  currentTrackIndex,
  isPlaying,
  isMuted,
  onTogglePlay,
  onToggleMute,
  onSelectTrack,
  onNextTrack
}) => {
  const [isPickerOpen, setIsPickerOpen] = useState(false);
  const pickerRef = useRef<HTMLDivElement | null>(null);

  const activeTrack = tracks[currentTrackIndex] || tracks[0];

  useEffect(() => {
    if (!isPickerOpen) return;
    const handleClickOutside = (e: MouseEvent) => {
      if (pickerRef.current && !pickerRef.current.contains(e.target as Node)) {
        setIsPickerOpen(false);
      }
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsPickerOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEsc);
    };
  }, [isPickerOpen]);

  return (
    <div ref={pickerRef} style={{ position: 'relative' }}>
      <div
        className="ocean-audio-pill"
        aria-label={`Background music controls: ${activeTrack.title}`}
      >
        {/* Track Selector Trigger (Cover + Title + Chevron) */}
        <button
          type="button"
          onClick={() => setIsPickerOpen((prev) => !prev)}
          title="Choose soundtrack"
          aria-expanded={isPickerOpen}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '8px',
            background: 'transparent',
            border: 'none',
            padding: 0,
            cursor: 'pointer',
            textAlign: 'left',
            color: 'inherit'
          }}
        >
          {/* Mini Album Cover Art or Deep Ocean Icon */}
          <div style={{
            position: 'relative',
            width: '28px',
            height: '28px',
            borderRadius: '8px',
            overflow: 'hidden',
            border: '1px solid rgba(34, 211, 238, 0.45)',
            flexShrink: 0,
            background: activeTrack.cover
              ? '#061224'
              : 'linear-gradient(135deg, #0E7490 0%, #1E1B4B 100%)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}>
            {activeTrack.cover ? (
              <img
                src={activeTrack.cover}
                alt={activeTrack.title}
                style={{
                  width: '100%',
                  height: '100%',
                  objectFit: 'cover'
                }}
              />
            ) : (
              <Music size={14} color="#67E8F9" />
            )}
          </div>

          {/* Track Title & Equalizer (hidden on narrow mobile screens) */}
          <div className="audio-track-meta">
            <span style={{
              fontFamily: 'var(--font-display)',
              fontSize: '0.76rem',
              fontWeight: 600,
              color: '#E0F2FE',
              lineHeight: 1.15,
              whiteSpace: 'nowrap',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '4px'
            }}>
              <span>{activeTrack.title}</span>
              <ChevronDown
                size={12}
                color="#67E8F9"
                style={{
                  transform: isPickerOpen ? 'rotate(180deg)' : 'rotate(0deg)',
                  transition: 'transform 0.2s ease'
                }}
              />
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
        </button>

        {/* Play / Pause Button */}
        <button
          type="button"
          onClick={onTogglePlay}
          title={isPlaying ? 'Pause music (P)' : 'Play music (P)'}
          aria-label={isPlaying ? 'Pause music (P)' : 'Play music (P)'}
          className="audio-ctrl-btn"
        >
          {isPlaying ? <Pause size={14} /> : <Play size={14} style={{ marginLeft: '1px' }} />}
        </button>

        {/* Switch Track Button */}
        {tracks.length > 1 && (
          <button
            type="button"
            onClick={onNextTrack}
            title="Next track"
            aria-label="Next track"
            className="audio-ctrl-btn"
          >
            <SkipForward size={13} />
          </button>
        )}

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

      {/* Track Selector Dropdown */}
      {isPickerOpen && (
        <div
          role="menu"
          aria-label="Select soundtrack"
          style={{
            position: 'absolute',
            top: 'calc(100% + 8px)',
            right: 0,
            width: '248px',
            padding: '8px',
            borderRadius: '16px',
            background: 'linear-gradient(165deg, rgba(10, 26, 50, 0.98) 0%, rgba(5, 14, 30, 0.99) 100%)',
            border: '1.5px solid rgba(56, 189, 248, 0.35)',
            boxShadow: '0 18px 40px rgba(2, 6, 23, 0.78)',
            zIndex: 80
          }}
        >
          <div style={{
            fontSize: '0.68rem',
            fontFamily: 'var(--font-display)',
            fontWeight: 700,
            letterSpacing: '0.06em',
            textTransform: 'uppercase',
            color: '#7DD3FC',
            padding: '4px 8px 6px'
          }}>
            Soundtrack Playlist
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
            {tracks.map((track, idx) => {
              const isCurrent = idx === currentTrackIndex;
              return (
                <button
                  key={track.id}
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    onSelectTrack(idx);
                    setIsPickerOpen(false);
                  }}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '10px',
                    width: '100%',
                    padding: '8px 10px',
                    borderRadius: '11px',
                    border: isCurrent
                      ? '1px solid rgba(34, 211, 238, 0.5)'
                      : '1px solid transparent',
                    background: isCurrent ? 'rgba(14, 116, 144, 0.35)' : 'transparent',
                    color: isCurrent ? '#ECFEFF' : 'var(--text-muted)',
                    cursor: 'pointer',
                    textAlign: 'left',
                    fontFamily: 'var(--font-display)',
                    fontSize: '0.8rem',
                    fontWeight: isCurrent ? 700 : 500,
                    transition: 'background 0.15s ease, color 0.15s ease'
                  }}
                >
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', minWidth: 0 }}>
                    <span style={{
                      fontSize: '0.7rem',
                      opacity: 0.7,
                      fontFamily: 'monospace'
                    }}>
                      {idx + 1}.
                    </span>
                    <span style={{
                      whiteSpace: 'nowrap',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis'
                    }}>
                      {track.title}
                    </span>
                  </span>
                  {isCurrent && <Check size={14} color="#22D3EE" style={{ flexShrink: 0 }} />}
                </button>
              );
            })}
          </div>

          <div style={{
            marginTop: '6px',
            paddingTop: '6px',
            borderTop: '1px solid rgba(56, 189, 248, 0.16)',
            fontSize: '0.68rem',
            color: 'var(--text-muted)',
            textAlign: 'center'
          }}>
            Press <kbd style={{
              padding: '1px 5px',
              borderRadius: '5px',
              background: 'rgba(34, 211, 238, 0.16)',
              border: '1px solid rgba(34, 211, 238, 0.35)',
              color: '#67E8F9',
              fontFamily: 'monospace'
            }}>P</kbd> anytime to play / pause
          </div>
        </div>
      )}
    </div>
  );
};
