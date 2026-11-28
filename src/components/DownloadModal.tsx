import React, { useState } from 'react';
import { X, Download, FileJson, Check } from 'lucide-react';
import confetti from 'canvas-confetti';
import type { SelectedTraits } from '../types/octos';
import { buildNftMetadata, generateHighResBlob } from '../utils/canvasRenderer';

interface DownloadModalProps {
  isOpen: boolean;
  onClose: () => void;
  selectedTraits: SelectedTraits;
}

export const DownloadModal: React.FC<DownloadModalProps> = ({
  isOpen,
  onClose,
  selectedTraits
}) => {
  const [octoName, setOctoName] = useState('Octo #1 - Custom Creation');
  const [resolution, setResolution] = useState<1000 | 2000>(1000);
  const [includeJson, setIncludeJson] = useState(true);
  const [isDownloading, setIsDownloading] = useState(false);
  const [downloadSuccess, setDownloadSuccess] = useState(false);

  if (!isOpen) return null;

  const handleDownload = async () => {
    setIsDownloading(true);

    try {
      // 1. Generate high-res blob
      const blob = await generateHighResBlob(selectedTraits, resolution);
      if (blob) {
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        const filename = `${octoName.toLowerCase().replace(/[^a-z0-9]/g, '_')}_${resolution}x${resolution}.png`;
        a.href = url;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
      }

      // 2. Download JSON Metadata if enabled
      if (includeJson) {
        const metadata = buildNftMetadata(octoName, selectedTraits);
        const jsonBlob = new Blob([JSON.stringify(metadata, null, 2)], { type: 'application/json' });
        const jsonUrl = URL.createObjectURL(jsonBlob);
        const aJson = document.createElement('a');
        aJson.href = jsonUrl;
        aJson.download = `${octoName.toLowerCase().replace(/[^a-z0-9]/g, '_')}_metadata.json`;
        document.body.appendChild(aJson);
        aJson.click();
        document.body.removeChild(aJson);
        URL.revokeObjectURL(jsonUrl);
      }

      // Confetti celebration!
      confetti({
        particleCount: 80,
        spread: 60,
        origin: { y: 0.6 }
      });

      setDownloadSuccess(true);
      setTimeout(() => {
        setDownloadSuccess(false);
        onClose();
      }, 1400);
    } catch (err) {
      console.error('Download error:', err);
    } finally {
      setIsDownloading(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        {/* Header */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          marginBottom: '20px'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{ fontSize: '1.4rem' }}>💾</span>
            <h3 style={{
              fontFamily: 'var(--font-display)',
              fontSize: '1.25rem',
              color: 'var(--text-main)'
            }}>
              Download Your Octo
            </h3>
          </div>
          <button
            onClick={onClose}
            className="ocean-close-btn"
          >
            <X size={18} />
          </button>
        </div>

        {/* Octo Name Input */}
        <div style={{ marginBottom: '18px' }}>
          <label style={{
            display: 'block',
            fontFamily: 'var(--font-display)',
            fontSize: '0.88rem',
            fontWeight: 600,
            color: 'var(--text-main)',
            marginBottom: '6px'
          }}>
            Octo Name
          </label>
          <input
            type="text"
            value={octoName}
            onChange={(e) => setOctoName(e.target.value)}
            className="ocean-input"
          />
        </div>

        {/* Resolution Options */}
        <div style={{ marginBottom: '18px' }}>
          <label style={{
            display: 'block',
            fontFamily: 'var(--font-display)',
            fontSize: '0.88rem',
            fontWeight: 600,
            color: 'var(--text-main)',
            marginBottom: '8px'
          }}>
            Output Resolution
          </label>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
            <button
              type="button"
              onClick={() => setResolution(1000)}
              className="btn-cartoon btn-neutral"
              style={{
                padding: '10px',
                fontSize: '0.88rem',
                borderRadius: '14px',
                borderColor: resolution === 1000 ? '#22D3EE' : 'rgba(56, 189, 248, 0.24)',
                background: resolution === 1000 ? 'rgba(14, 116, 144, 0.35)' : undefined,
                color: resolution === 1000 ? '#67E8F9' : 'var(--text-main)'
              }}
            >
              <span>Standard (1000x1000)</span>
            </button>
            <button
              type="button"
              onClick={() => setResolution(2000)}
              className="btn-cartoon btn-neutral"
              style={{
                padding: '10px',
                fontSize: '0.88rem',
                borderRadius: '14px',
                borderColor: resolution === 2000 ? '#22D3EE' : 'rgba(56, 189, 248, 0.24)',
                background: resolution === 2000 ? 'rgba(14, 116, 144, 0.35)' : undefined,
                color: resolution === 2000 ? '#67E8F9' : 'var(--text-main)'
              }}
            >
              <span>Ultra HD (2000x2000)</span>
            </button>
          </div>
        </div>

        {/* Metadata JSON Toggle */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '12px 14px',
          background: 'rgba(6, 16, 32, 0.78)',
          borderRadius: '16px',
          border: '1px solid rgba(56, 189, 248, 0.22)',
          marginBottom: '24px',
          cursor: 'pointer',
          transition: 'border-color 0.2s ease'
        }}
        onClick={() => setIncludeJson(!includeJson)}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <FileJson size={20} color="#22D3EE" />
            <div>
              <div style={{ fontFamily: 'var(--font-display)', fontSize: '0.88rem', fontWeight: 600, color: 'var(--text-main)' }}>
                Include JSON Metadata
              </div>
              <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                Compatible with MultiversX ESDT-NFT standard
              </div>
            </div>
          </div>
          <div style={{
            width: '22px',
            height: '22px',
            borderRadius: '6px',
            border: '2px solid',
            borderColor: includeJson ? '#22D3EE' : 'rgba(148, 163, 184, 0.45)',
            background: includeJson ? '#22D3EE' : 'rgba(15, 34, 62, 0.8)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: '#030812',
            transition: 'all 0.2s ease'
          }}>
            {includeJson && <Check size={14} strokeWidth={3} />}
          </div>
        </div>

        {/* Download Trigger */}
        <button
          onClick={handleDownload}
          disabled={isDownloading}
          className="btn-cartoon btn-primary"
          style={{
            width: '100%',
            padding: '14px',
            fontSize: '1.05rem'
          }}
        >
          {downloadSuccess ? (
            <>
              <Check size={20} />
              <span>Downloaded successfully! 🎉</span>
            </>
          ) : isDownloading ? (
            <span>Generating HD artwork...</span>
          ) : (
            <>
              <Download size={20} />
              <span>Download Files Now</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
};
