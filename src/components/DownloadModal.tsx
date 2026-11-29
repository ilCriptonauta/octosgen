import React, { useState } from 'react';
import { X, Download, FileJson, Check, Share2 } from 'lucide-react';
import confetti from 'canvas-confetti';
import type { SelectedTraits } from '../types/octos';
import { buildNftMetadata, generateHighResBlob } from '../utils/canvasRenderer';

interface DownloadModalProps {
  isOpen: boolean;
  onClose: () => void;
  selectedTraits: SelectedTraits;
}

function triggerBlobDownload(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.rel = 'noopener';
  a.style.display = 'none';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  // Delay revocation so iOS Safari & Android Chrome finish reading the blob
  setTimeout(() => {
    URL.revokeObjectURL(url);
  }, 60_000);
}

export const DownloadModal: React.FC<DownloadModalProps> = ({
  isOpen,
  onClose,
  selectedTraits
}) => {
  const [octoName, setOctoName] = useState('Octo #1 - Custom Creation');
  const [resolution, setResolution] = useState<1000 | 2000>(1000);
  const [isDownloadingPng, setIsDownloadingPng] = useState(false);
  const [isSharingPng, setIsSharingPng] = useState(false);
  const [pngSuccess, setPngSuccess] = useState(false);
  const [jsonSuccess, setJsonSuccess] = useState(false);

  if (!isOpen) return null;

  const safeSlug = octoName.toLowerCase().replace(/[^a-z0-9]/g, '_') || 'octo_custom';
  const pngFilename = `${safeSlug}_${resolution}x${resolution}.png`;
  const jsonFilename = `${safeSlug}_metadata.json`;

  const canNativeShareFiles =
    typeof navigator !== 'undefined' &&
    typeof navigator.share === 'function' &&
    typeof navigator.canShare === 'function';

  const handleDownloadPng = async () => {
    setIsDownloadingPng(true);

    try {
      const blob = await generateHighResBlob(selectedTraits, resolution);
      if (!blob) {
        throw new Error('Could not generate PNG image.');
      }

      triggerBlobDownload(blob, pngFilename);

      confetti({
        particleCount: 80,
        spread: 60,
        origin: { y: 0.6 }
      });

      setPngSuccess(true);
      setTimeout(() => {
        setPngSuccess(false);
      }, 2200);
    } catch (err) {
      console.error('PNG download error:', err);
    } finally {
      setIsDownloadingPng(false);
    }
  };

  const handleShareOrSaveMobile = async () => {
    setIsSharingPng(true);

    try {
      const blob = await generateHighResBlob(selectedTraits, resolution);
      if (!blob) {
        throw new Error('Could not generate PNG image.');
      }

      const file = new File([blob], pngFilename, { type: 'image/png' });
      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        await navigator.share({
          title: octoName,
          text: 'Created with Octos Generator',
          files: [file]
        });
      } else {
        triggerBlobDownload(blob, pngFilename);
      }

      setPngSuccess(true);
      setTimeout(() => {
        setPngSuccess(false);
      }, 2200);
    } catch (err: any) {
      // Ignore user-cancelled native share sheet
      if (err?.name !== 'AbortError') {
        console.error('Share image error:', err);
      }
    } finally {
      setIsSharingPng(false);
    }
  };

  const handleDownloadJson = () => {
    const metadata = buildNftMetadata(octoName, selectedTraits);
    const jsonBlob = new Blob([JSON.stringify(metadata, null, 2)], {
      type: 'application/json'
    });
    triggerBlobDownload(jsonBlob, jsonFilename);

    setJsonSuccess(true);
    setTimeout(() => {
      setJsonSuccess(false);
    }, 2000);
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
            type="button"
            onClick={onClose}
            className="ocean-close-btn"
            aria-label="Close download modal"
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
        <div style={{ marginBottom: '22px' }}>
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

        {/* Action Buttons (Separated so Mobile Safari/Chrome never cancel PNG download) */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          <button
            type="button"
            onClick={handleDownloadPng}
            disabled={isDownloadingPng || isSharingPng}
            className="btn-cartoon btn-primary"
            style={{
              width: '100%',
              padding: '14px',
              fontSize: '1.02rem'
            }}
          >
            {pngSuccess ? (
              <>
                <Check size={20} />
                <span>PNG Saved! 🎉</span>
              </>
            ) : isDownloadingPng ? (
              <span>Generating HD PNG...</span>
            ) : (
              <>
                <Download size={20} />
                <span>Download PNG Image</span>
              </>
            )}
          </button>

          {canNativeShareFiles && (
            <button
              type="button"
              onClick={handleShareOrSaveMobile}
              disabled={isDownloadingPng || isSharingPng}
              className="btn-cartoon btn-lilac"
              style={{
                width: '100%',
                padding: '12px 14px',
                fontSize: '0.92rem'
              }}
            >
              <Share2 size={17} />
              <span>{isSharingPng ? 'Preparing image...' : 'Save to Photos / Share PNG'}</span>
            </button>
          )}

          <button
            type="button"
            onClick={handleDownloadJson}
            className="btn-cartoon btn-neutral"
            style={{
              width: '100%',
              padding: '11px 14px',
              fontSize: '0.88rem',
              borderRadius: '14px'
            }}
          >
            {jsonSuccess ? (
              <>
                <Check size={17} color="#2DD4BF" />
                <span>JSON Metadata Downloaded</span>
              </>
            ) : (
              <>
                <FileJson size={17} color="#22D3EE" />
                <span>Download JSON Metadata (ESDT-NFT)</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
