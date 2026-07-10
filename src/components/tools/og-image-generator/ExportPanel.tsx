import { getSize, FORMAT_EXT, type ExportFormat, type OgSettings } from './logic';

const FORMATS: ExportFormat[] = ['png', 'jpeg', 'webp'];

interface ExportPanelProps {
  settings: OgSettings;
  exporting: boolean;
  exportError: string | null;
  onFormatChange: (f: ExportFormat) => void;
  onDownload: () => void;
  onDownloadAll: () => void;
}

export function ExportPanel({
  settings, exporting, exportError, onFormatChange, onDownload, onDownloadAll,
}: ExportPanelProps) {
  const size = getSize(settings.sizeId);

  return (
    <section className="og-panel" aria-labelledby="og-export-title">
      <h2 className="og-panel__title" id="og-export-title">Download</h2>
      <div className="og-settings">
        <div className="og-segment" role="radiogroup" aria-label="Export format">
          {FORMATS.map(f => (
            <button
              key={f}
              type="button"
              role="radio"
              aria-checked={settings.format === f}
              className={`og-segment__btn${settings.format === f ? ' og-segment__btn--active' : ''}`}
              onClick={() => onFormatChange(f)}
            >
              {f.toUpperCase()}
            </button>
          ))}
        </div>

        <div className="og-export-actions">
          <button type="button" className="og-btn og-btn--primary" onClick={onDownload} disabled={exporting}>
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path d="M12 4v12m0 0-4-4m4 4 4-4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              <path d="M4 17v2a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-2" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
            </svg>
            {exporting ? 'Exporting…' : `Download ${size.label} .${FORMAT_EXT[settings.format]}`}
          </button>
          <button type="button" className="og-btn og-btn--ghost" onClick={onDownloadAll} disabled={exporting}>
            All sizes (ZIP)
          </button>
        </div>

        <div aria-live="polite">
          {exportError && <p className="og-notice og-notice--error" role="alert">{exportError}</p>}
        </div>

        <p className="og-field__hint">
          PNG is lossless; JPEG and WebP are smaller. The ZIP contains all four sizes as PNG.
        </p>
      </div>
    </section>
  );
}
