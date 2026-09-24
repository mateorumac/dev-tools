import { useRef, useState, useCallback } from 'react';
import { formatFileSize, ACCEPT_ATTR, type SourceImage } from './logic';

interface UploadPanelProps {
  source: SourceImage | null;
  error: string | null;
  warning: string | null;
  onSelect: (file: File) => void;
  onClear: () => void;
}

export function UploadPanel({ source, error, warning, onSelect, onClear }: UploadPanelProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [isDragOver, setIsDragOver] = useState(false);

  const handleFiles = useCallback((files: FileList | null) => {
    const file = files?.[0];
    if (file) onSelect(file);
  }, [onSelect]);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    handleFiles(e.dataTransfer.files);
  }, [handleFiles]);

  return (
    <section className="fg-panel" aria-labelledby="fg-upload-title">
      <h2 className="fg-panel__title" id="fg-upload-title">Source image</h2>

      {!source ? (
        <button
          type="button"
          className={`fg-dropzone${isDragOver ? ' fg-dropzone--active' : ''}`}
          onClick={() => inputRef.current?.click()}
          onDragOver={e => { e.preventDefault(); setIsDragOver(true); }}
          onDragLeave={() => setIsDragOver(false)}
          onDrop={handleDrop}
        >
          <span className="fg-dropzone__icon" aria-hidden="true">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
              <path d="M12 16V4m0 0-4 4m4-4 4 4" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round"/>
              <path d="M4 16v3a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-3" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round"/>
            </svg>
          </span>
          <span className="fg-dropzone__label">Drop an image here</span>
          <span className="fg-dropzone__hint">PNG, JPEG, WebP, or SVG · square, 512×512 or larger works best</span>
          <span className="fg-dropzone__cta" aria-hidden="true">Choose image</span>
        </button>
      ) : (
        <div className="fg-source">
          <div className="fg-source__thumb-wrap">
            <img className="fg-source__thumb" src={source.previewUrl} alt={`Source image: ${source.name}`} />
          </div>
          <div className="fg-source__meta">
            <p className="fg-source__name" title={source.name}>{source.name}</p>
            <p className="fg-source__dims">
              {source.isSvg ? 'SVG (scales losslessly)' : `${source.width}×${source.height}`} · {formatFileSize(source.size)}
            </p>
            <div className="fg-source__actions">
              <button type="button" className="fg-btn fg-btn--ghost" onClick={() => inputRef.current?.click()}>
                Replace
              </button>
              <button type="button" className="fg-btn fg-btn--ghost fg-btn--danger" onClick={onClear}>
                Remove
              </button>
            </div>
          </div>
        </div>
      )}

      <input
        ref={inputRef}
        type="file"
        accept={ACCEPT_ATTR}
        className="visually-hidden"
        onChange={e => { handleFiles(e.target.files); e.target.value = ''; }}
        aria-label="Choose a source image"
      />

      <div aria-live="polite">
        {error && <p className="fg-notice fg-notice--error" role="alert">{error}</p>}
        {!error && warning && <p className="fg-notice fg-notice--warning">{warning}</p>}
      </div>
    </section>
  );
}
