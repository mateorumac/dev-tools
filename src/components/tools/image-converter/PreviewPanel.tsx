import { useState, useRef, useCallback } from 'react';
import {
  formatFileSize,
  estimateOutputSize,
  type ImageFile,
  type ConversionSettings,
  type ConvertedImage,
  type FileState,
} from './logic';
import type { ConversionState } from './useImageConverter';

interface Props {
  files: ImageFile[];
  conversions: Map<string, ConvertedImage>;
  fileStatuses: Map<string, FileState>;
  settings: ConversionSettings;
  conversionState: ConversionState;
  activeIndex: number;
  onNavigate: (i: number) => void;
}

// Estimate output dimensions before conversion runs
function getEstDimensions(
  file: ImageFile,
  settings: ConversionSettings,
): { w: number; h: number } {
  if (!settings.resize) return { w: file.width, h: file.height };

  if (settings.format === 'ico') {
    return { w: Math.min(256, file.width), h: Math.min(256, file.height) };
  }

  if (settings.resizePreset !== 'custom') {
    const scale = settings.resizePreset / 100;
    return {
      w: Math.round(file.width * scale),
      h: Math.round(file.height * scale),
    };
  }

  const w = parseInt(settings.width, 10);
  const h = parseInt(settings.height, 10);
  if (!isNaN(w) && w > 0 && !isNaN(h) && h > 0) return { w, h };
  if (!isNaN(w) && w > 0) return { w, h: Math.round(file.height * (w / file.width)) };
  if (!isNaN(h) && h > 0) return { w: Math.round(file.width * (h / file.height)), h };

  return { w: file.width, h: file.height };
}

function DeltaSpan({ pct }: { pct: number }) {
  if (pct > 0) return <span className="ic-delta--smaller">{pct}% smaller</span>;
  if (pct < 0) return <span className="ic-delta--larger">{Math.abs(pct)}% larger</span>;
  return <span className="ic-delta--equal">same size</span>;
}

export function PreviewPanel({
  files,
  conversions,
  fileStatuses,
  settings,
  activeIndex,
  onNavigate,
}: Props) {
  const [lightboxSrc, setLightboxSrc] = useState<string | null>(null);
  const [lightboxAlt, setLightboxAlt] = useState('');
  const dialogRef = useRef<HTMLDialogElement>(null);

  const file = files.length > 0 ? files[Math.min(activeIndex, files.length - 1)] : null;
  const conv = file ? conversions.get(file.id) : undefined;
  const status = file ? fileStatuses.get(file.id) : undefined;
  const isConverting = status?.status === 'converting';
  const isError = status?.status === 'error';

  const savingsPct = conv && file
    ? Math.round((1 - conv.size / file.size) * 100)
    : null;

  const estimatedBytes = file && !conv ? estimateOutputSize(file, settings) : null;
  const estDims = file && !conv ? getEstDimensions(file, settings) : null;
  const estSavingsPct = file && estimatedBytes !== null
    ? Math.round((1 - estimatedBytes / file.size) * 100)
    : null;


  const openLightbox = useCallback((src: string, alt: string) => {
    setLightboxSrc(src);
    setLightboxAlt(alt);
    dialogRef.current?.showModal();
  }, []);

  const closeLightbox = useCallback(() => {
    dialogRef.current?.close();
    setLightboxSrc(null);
  }, []);

  const handleDialogClick = useCallback(
    (e: React.MouseEvent<HTMLDialogElement>) => {
      if (e.target === dialogRef.current) closeLightbox();
    },
    [closeLightbox],
  );

  return (
    <div className="ic-card ic-preview">

      {/* ── Header ──────────────────────────────────────────────────── */}
      <div className="ic-preview__hd">
        <div className="ic-preview__hd-left">
          <h2 className="ic-card__title">Preview</h2>
          {files.length > 1 && (
            <nav className="ic-preview__nav" aria-label="Navigate files">
              <button
                type="button"
                className="ic-preview__nav-btn"
                aria-label="Previous image"
                disabled={activeIndex === 0}
                onClick={() => onNavigate(activeIndex - 1)}
              >
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                  <path d="M15 18l-6-6 6-6" stroke="currentColor" strokeWidth="2.25" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </button>
              <span className="ic-preview__nav-count" aria-live="polite">
                {activeIndex + 1} / {files.length}
              </span>
              <button
                type="button"
                className="ic-preview__nav-btn"
                aria-label="Next image"
                disabled={activeIndex === files.length - 1}
                onClick={() => onNavigate(activeIndex + 1)}
              >
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                  <path d="M9 18l6-6-6-6" stroke="currentColor" strokeWidth="2.25" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </button>
            </nav>
          )}
        </div>

        <div className="ic-preview__hd-right">
          {file && (
            <p className="ic-preview__filename" title={file.name}>
              Previewing: <strong>{file.name}</strong>
            </p>
          )}
        </div>
      </div>

      {/* ── No files — polished empty state ─────────────────────────── */}
      {!file ? (
        <div className="ic-preview__empty-state">
          <div className="ic-preview__empty-icon" aria-hidden="true">
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none">
              <rect x="3" y="3" width="18" height="18" rx="3" stroke="currentColor" strokeWidth="1.25"/>
              <circle cx="8.5" cy="8.5" r="1.5" fill="currentColor" stroke="none"/>
              <path d="m3 15 5-5 4 4 3-3 6 6" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </div>
          <p className="ic-preview__empty-title">Upload an image to see a preview</p>
          <p className="ic-preview__empty-desc">Original and converted images will appear here side by side.</p>
        </div>

      ) : (
        /* ── Side-by-side ─────────────────────────────────────────── */
        <div className="ic-preview__split">

          {/* ── Column headers ──────────────────────────────────────── */}
          <div className="ic-preview__cols-hd">

            {/* Original */}
            <div className="ic-preview__pane-hd">
              <span className="ic-preview__pane-label">Original</span>
              <div className="ic-preview__pane-meta">
                <span>{formatFileSize(file.size)}</span>
                <span className="ic-sep" aria-hidden="true">·</span>
                <span>{file.width}&thinsp;×&thinsp;{file.height}</span>
                <span className="ic-sep" aria-hidden="true">·</span>
                <span>{file.format}</span>
              </div>
            </div>


            {/* Output */}
            <div className="ic-preview__pane-hd">
              <span className="ic-preview__pane-label">
                Output ({conv ? conv.format : settings.format.toUpperCase()})
              </span>
              <div className="ic-preview__pane-meta">
                {conv ? (
                  <>
                    <span>{formatFileSize(conv.size)}</span>
                    <span className="ic-sep" aria-hidden="true">·</span>
                    <span>{conv.width}&thinsp;×&thinsp;{conv.height}</span>
                    {savingsPct !== null && (
                      <>
                        <span className="ic-sep" aria-hidden="true">·</span>
                        <DeltaSpan pct={savingsPct} />
                      </>
                    )}
                  </>
                ) : isError ? (
                  <span className="ic-meta-error">{status?.error ?? 'Conversion failed'}</span>
                ) : isConverting ? (
                  <span className="ic-meta-muted">Converting…</span>
                ) : estDims !== null ? (
                  <>
                    {estimatedBytes !== null && (
                      <>
                        <span>{formatFileSize(estimatedBytes)}</span>
                        <span className="ic-sep" aria-hidden="true">·</span>
                      </>
                    )}
                    <span>{estDims.w}&thinsp;×&thinsp;{estDims.h}</span>
                    {estSavingsPct !== null && (
                      <>
                        <span className="ic-sep" aria-hidden="true">·</span>
                        <DeltaSpan pct={estSavingsPct} />
                      </>
                    )}
                  </>
                ) : null}
              </div>
            </div>
          </div>

          {/* ── Image row with divider ───────────────────────────────── */}
          <div className="ic-preview__cols-body">

            {/* Original image — always clickable */}
            <button
              type="button"
              className="ic-pane-image"
              onClick={() => openLightbox(file.previewUrl, `Original: ${file.name}`)}
              aria-label={`Enlarge original: ${file.name}`}
            >
              <img
                src={file.previewUrl}
                alt={`Original: ${file.name}`}
                className="ic-pane-img"
                draggable={false}
              />
              <span className="ic-pane-zoom-hint" aria-hidden="true">
                <svg width="11" height="11" viewBox="0 0 24 24" fill="none">
                  <circle cx="11" cy="11" r="7" stroke="currentColor" strokeWidth="2"/>
                  <path d="M16.5 16.5L21 21M11 8v6M8 11h6" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
                </svg>
                Enlarge
              </span>
            </button>

            {/* Output image */}
            {conv ? (
              <button
                type="button"
                className="ic-pane-image"
                onClick={() => openLightbox(conv.url, `Output: ${file.name}`)}
                aria-label={`Enlarge output: ${file.name}`}
              >
                <img
                  src={conv.url}
                  alt={`Output: ${file.name}`}
                  className="ic-pane-img"
                  draggable={false}
                />
                <span className="ic-pane-zoom-hint" aria-hidden="true">
                  <svg width="11" height="11" viewBox="0 0 24 24" fill="none">
                    <circle cx="11" cy="11" r="7" stroke="currentColor" strokeWidth="2"/>
                    <path d="M16.5 16.5L21 21M11 8v6M8 11h6" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
                  </svg>
                  Enlarge
                </span>
              </button>
            ) : (
              <div className="ic-pane-image ic-pane-image--static">
                <img
                  src={file.previewUrl}
                  alt=""
                  aria-hidden="true"
                  className={`ic-pane-img${isConverting ? ' ic-pane-img--dim' : isError ? ' ic-pane-img--error-bg' : ''}`}
                  draggable={false}
                />
                {isConverting && (
                  <div className="ic-pane-overlay ic-pane-overlay--converting" aria-live="polite">
                    <svg className="ic-spin" width="22" height="22" viewBox="0 0 24 24" fill="none" aria-label="Converting">
                      <path d="M21 12a9 9 0 1 1-6.219-8.56" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"/>
                    </svg>
                    <span>Converting…</span>
                  </div>
                )}
                {isError && (
                  <div className="ic-pane-overlay ic-pane-overlay--error" aria-live="polite">
                    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                      <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="1.75"/>
                      <path d="M12 8v4M12 16h.01" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
                    </svg>
                    <span>{status?.error ?? 'Conversion failed'}</span>
                  </div>
                )}
              </div>
            )}

          </div>
        </div>
      )}

      {/* ── Lightbox (native <dialog>) ─────────────────────────────────── */}
      <dialog
        ref={dialogRef}
        className="ic-lightbox"
        onClick={handleDialogClick}
        aria-label={lightboxAlt || 'Image preview'}
      >
        <div className="ic-lightbox__frame">
          {lightboxSrc && (
            <img
              src={lightboxSrc}
              alt={lightboxAlt}
              className="ic-lightbox__img"
              draggable={false}
            />
          )}
          <button
            type="button"
            className="ic-lightbox__close"
            onClick={closeLightbox}
            aria-label="Close preview (Esc)"
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path d="M18 6L6 18M6 6l12 12" stroke="currentColor" strokeWidth="2.25" strokeLinecap="round"/>
            </svg>
          </button>
        </div>
      </dialog>
    </div>
  );
}
