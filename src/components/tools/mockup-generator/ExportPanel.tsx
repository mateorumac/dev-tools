import type { ExportKind } from './useMockupGenerator';

interface ExportPanelProps {
  hasImage: boolean;
  exporting: ExportKind | null;
  exportError: string | null;
  onDownload: (kind: ExportKind) => void;
}

export function ExportPanel({ hasImage, exporting, exportError, onDownload }: ExportPanelProps) {
  const busy = exporting !== null;

  return (
    <section className="mk-panel" aria-labelledby="mk-export-title">
      <h2 className="mk-panel__title" id="mk-export-title">Download</h2>
      <div className="mk-settings">
        <div className="mk-export-actions">
          <button
            type="button"
            className="mk-btn mk-btn--primary"
            onClick={() => onDownload('png')}
            disabled={!hasImage || busy}
          >
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path d="M12 4v12m0 0-4-4m4 4 4-4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              <path d="M4 17v2a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-2" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
            </svg>
            {exporting === 'png' ? 'Exporting…' : 'Download PNG'}
          </button>
          <button
            type="button"
            className="mk-btn mk-btn--ghost"
            onClick={() => onDownload('webp')}
            disabled={!hasImage || busy}
          >
            {exporting === 'webp' ? 'Exporting…' : 'Download WebP'}
          </button>
          <button
            type="button"
            className="mk-btn mk-btn--ghost"
            onClick={() => onDownload('svg')}
            disabled={!hasImage || busy}
          >
            {exporting === 'svg' ? 'Exporting…' : 'Download SVG'}
          </button>
        </div>

        <div aria-live="polite">
          {exportError && <p className="mk-notice mk-notice--error" role="alert">{exportError}</p>}
        </div>

        {/* Static copy — text that changed with state would change the panel height */}
        <p className="mk-field__hint">
          PNG is lossless; WebP is much smaller. SVG has an editable vector frame with your
          original image embedded at full resolution.
        </p>
      </div>
    </section>
  );
}
