import { useState, useCallback } from 'react';
import { formatFileSize, type ImageFile, type ConvertedImage, type FileState } from './logic';

interface Props {
  files: ImageFile[];
  conversions: Map<string, ConvertedImage>;
  fileStatuses: Map<string, FileState>;
  isPasting: boolean;
  isConverting: boolean;
  activeIndex: number;
  onAdd: (files: FileList | File[]) => Promise<void>;
  onRemove: (id: string) => void;
  onClear: () => void;
  onSelect: (index: number) => void;
  fileInputRef: React.RefObject<HTMLInputElement | null>;
}

export function UploadPanel({
  files,
  conversions,
  fileStatuses,
  isPasting,
  isConverting,
  activeIndex,
  onAdd,
  onRemove,
  onClear,
  onSelect,
  fileInputRef,
}: Props) {
  const [dragOver, setDragOver] = useState(false);

  const handleDrop = useCallback(
    async (e: React.DragEvent) => {
      e.preventDefault();
      // stopPropagation opts this drop out of the document-level handler in
      // useDragOverlay so files are not added twice. The capture-phase listener
      // in useDragOverlay still fires first to reset overlay state and prevent
      // the browser from navigating away.
      e.stopPropagation();
      setDragOver(false);
      await onAdd(e.dataTransfer.files);
    },
    [onAdd],
  );

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(true);
  };

  const handleDragLeave = () => setDragOver(false);

  const handleInput = useCallback(
    async (e: React.ChangeEvent<HTMLInputElement>) => {
      if (e.target.files) await onAdd(e.target.files);
      e.target.value = '';
    },
    [onAdd],
  );

  return (
    <>
      {/* ── Upload zone ─────────────────────────────────────────── */}
      <div className="ic-card">
        <div className="ic-card__head">
          <h2 className="ic-card__title">Upload images</h2>
          {isPasting && (
            <span className="ic-paste-badge" role="status" aria-live="polite">
              <svg width="11" height="11" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path d="M9 12l2 2 4-4" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
                <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="2"/>
              </svg>
              Pasted from clipboard
            </span>
          )}
        </div>

        <div
          className={`ic-upload-zone${dragOver ? ' ic-upload-zone--over' : ''}`}
          role="region"
          aria-label="Image upload area — drag and drop images here, or click to browse"
          onDrop={handleDrop}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onClick={() => fileInputRef.current?.click()}
        >
          <div className="ic-upload-body">
            <div className="ic-upload-icon" aria-hidden="true">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" stroke="currentColor" strokeWidth="2.25" strokeLinecap="round" strokeLinejoin="round"/>
                <polyline points="17 8 12 3 7 8" stroke="currentColor" strokeWidth="2.25" strokeLinecap="round" strokeLinejoin="round"/>
                <line x1="12" y1="3" x2="12" y2="15" stroke="currentColor" strokeWidth="2.25" strokeLinecap="round"/>
              </svg>
            </div>
            <p className="ic-upload-title">Drop images here</p>
            <p className="ic-upload-hint">PNG, JPEG, WebP, AVIF, GIF, BMP &mdash; up to 20 MB each</p>
          </div>

          <div className="ic-upload-actions" onClick={e => e.stopPropagation()}>
            <button
              type="button"
              className="ic-choose-btn"
              onClick={() => fileInputRef.current?.click()}
            >
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                <polyline points="17 8 12 3 7 8" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                <line x1="12" y1="3" x2="12" y2="15" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
              </svg>
              Choose files
            </button>
            <span className="ic-upload-or">or drag &amp; drop</span>
          </div>

          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            multiple
            className="ic-file-input"
            aria-label="Upload images"
            onChange={handleInput}
          />
        </div>
      </div>

      {/* ── File queue ──────────────────────────────────────────── */}
      <div className="ic-card">
        <div className={`ic-card__head${files.length > 0 ? ' ic-card__head--divided' : ''}`}>
          <h2 className="ic-card__title">
            Selected images{files.length > 0 ? ` (${files.length})` : ''}
          </h2>
          {files.length > 0 && (
            <button
              type="button"
              className="ic-clear-btn"
              onClick={onClear}
              disabled={isConverting}
            >
              Clear all
            </button>
          )}
        </div>

        {files.length === 0 ? (
          <div className="ic-file-empty">
            <div className="ic-file-empty__icon" aria-hidden="true">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                <rect x="3" y="3" width="18" height="18" rx="3" stroke="currentColor" strokeWidth="1.5"/>
                <circle cx="8.5" cy="8.5" r="1.5" fill="currentColor" stroke="none"/>
                <path d="m3 15 5-5 4 4 3-3 6 6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </div>
            <p className="ic-file-empty__text">
              No images selected yet.<br />Drop files above or paste with Ctrl+V.
            </p>
          </div>
        ) : (
          <ul className="ic-file-list" role="list" aria-label="Selected images">
            {files.map((f, idx) => {
              const conv = conversions.get(f.id);
              const status = fileStatuses.get(f.id);
              const isActive = idx === activeIndex;
              const savingsPct = conv ? Math.round((1 - conv.size / f.size) * 100) : null;

              return (
                <li
                  key={f.id}
                  className={`ic-file-item${isActive ? ' ic-file-item--active' : ''}`}
                  role="listitem"
                  onClick={() => onSelect(idx)}
                  aria-current={isActive ? 'true' : undefined}
                  style={{ cursor: 'pointer' }}
                >
                  <img
                    src={f.previewUrl}
                    alt=""
                    className="ic-file-thumb"
                    aria-hidden="true"
                  />
                  <div className="ic-file-info">
                    <span className="ic-file-name" title={f.name}>{f.name}</span>
                    <span className="ic-file-meta">
                      {formatFileSize(f.size)} &middot; {f.width}&times;{f.height}
                      {conv && <> &middot; {formatFileSize(conv.size)}</>}
                    </span>
                  </div>

                  <div className="ic-file-badges">
                    {status?.status === 'converting' && (
                      <span className="ic-status ic-status--converting" aria-label="Converting">
                        <svg className="ic-spin" width="13" height="13" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                          <path d="M21 12a9 9 0 1 1-6.219-8.56" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"/>
                        </svg>
                      </span>
                    )}
                    {status?.status === 'done' && (
                      <span className="ic-status ic-status--done" aria-label="Done">
                        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                          <path d="M20 6L9 17l-5-5" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
                        </svg>
                      </span>
                    )}
                    {status?.status === 'error' && (
                      <span
                        className="ic-status ic-status--error"
                        aria-label={`Error: ${status.error ?? 'Conversion failed'}`}
                        title={status.error}
                      >
                        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                          <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="2"/>
                          <path d="M12 8v4M12 16h.01" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
                        </svg>
                      </span>
                    )}

                    <span className="ic-file-badge">
                      {(conv ? conv.format : f.format).toUpperCase()}
                    </span>

                    {savingsPct !== null && (
                      <span className={`ic-file-pct${savingsPct > 0 ? ' ic-file-pct--smaller' : savingsPct < 0 ? ' ic-file-pct--larger' : ''}`}>
                        {savingsPct > 0 ? `−${savingsPct}%` : savingsPct < 0 ? `+${Math.abs(savingsPct)}%` : '='}
                      </span>
                    )}
                  </div>

                  <button
                    type="button"
                    className="ic-file-remove"
                    aria-label={`Remove ${f.name}`}
                    disabled={status?.status === 'converting'}
                    onClick={e => { e.stopPropagation(); onRemove(f.id); }}
                  >
                    <svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden="true">
                      <path d="M9 3 3 9M3 3l6 6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
                    </svg>
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </>
  );
}
