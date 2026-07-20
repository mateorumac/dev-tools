import type {
  ConversionSettings,
  ImageFile,
  OutputFormat,
  ResizePreset,
} from './logic';
import {
  formatFileSize,
  formatSupportsQuality,
  formatIsLossless,
} from './logic';
import { useEstimatedSize } from './useEstimatedSize';
import type { ConversionState, OverallProgress } from './useImageConverter';

interface Props {
  settings: ConversionSettings;
  files: ImageFile[];
  conversionState: ConversionState;
  overallProgress: OverallProgress | null;
  hasFiles: boolean;
  hasConversions: boolean;
  setFormat: (f: OutputFormat) => void;
  setQuality: (q: number) => void;
  setResize: (on: boolean) => void;
  setResizePreset: (preset: ResizePreset | 'custom') => void;
  setWidth: (w: string) => void;
  setHeight: (h: string) => void;
  setLockAspectRatio: (lock: boolean) => void;
  setSetting: <K extends keyof ConversionSettings>(key: K, value: ConversionSettings[K]) => void;
  onConvert: () => void;
  onDownload: () => Promise<void>;
}

const FORMATS: { id: OutputFormat; label: string }[] = [
  { id: 'jpeg', label: 'JPEG' },
  { id: 'png',  label: 'PNG' },
  { id: 'webp', label: 'WEBP' },
  { id: 'avif', label: 'AVIF' },
  { id: 'ico',  label: 'ICO' },
];

const PRESETS: { value: ResizePreset; label: string }[] = [
  { value: 25,  label: '25%' },
  { value: 50,  label: '50%' },
  { value: 75,  label: '75%' },
  { value: 100, label: '100%' },
];

export function SettingsPanel({
  settings,
  files,
  conversionState,
  overallProgress,
  hasFiles,
  hasConversions,
  setFormat,
  setQuality,
  setResize,
  setResizePreset,
  setWidth,
  setHeight,
  setLockAspectRatio,
  setSetting,
  onConvert,
  onDownload,
}: Props) {
  const converting = conversionState === 'converting';
  const done = conversionState === 'done' && hasConversions;
  const showQuality = formatSupportsQuality(settings.format);
  const isLossless = formatIsLossless(settings.format);
  const pixelInputsReadOnly = settings.resizePreset !== 'custom';

  // Estimated output size based on the first file (shown as a hint)
  const firstFile = files[0] ?? null;
  const estimatedSize = useEstimatedSize(firstFile, settings);
  const showEstimate = estimatedSize !== null && files.length > 0 && !done;

  const convertBtnLabel = overallProgress
    ? `Exporting ${overallProgress.done} of ${overallProgress.total}…`
    : 'Export images';

  return (
    <div className="ic-card ic-settings">

      {/* ── Format ──────────────────────────────────────────────── */}
      <section className="ic-section">
        <p className="ic-section-label">Output format</p>
        <div className="ic-format-grid">
          {FORMATS.map(f => (
            <button
              key={f.id}
              type="button"
              className={`ic-format-btn${settings.format === f.id ? ' ic-format-btn--active' : ''}`}
              onClick={() => setFormat(f.id)}
              disabled={converting}
            >
              {f.label}
            </button>
          ))}
        </div>
      </section>

      {/* ── Quality ─────────────────────────────────────────────── */}
      <section className="ic-section">
        <div className="ic-quality-head">
          <p className="ic-section-label" style={{ marginBottom: 0 }}>Quality</p>
          {showEstimate && showQuality && (
            <span className="ic-est-size" aria-label={`Estimated output size: ~${formatFileSize(estimatedSize!)}`}>
              ~{formatFileSize(estimatedSize!)}
            </span>
          )}
        </div>
        {showQuality ? (
          <div className="ic-quality-row">
            <input
              type="range"
              className="ic-range"
              min={1}
              max={100}
              value={settings.quality}
              style={{ ['--range-val']: `${settings.quality}%` } as React.CSSProperties}
              onChange={e => setQuality(Number(e.target.value))}
              aria-label="Quality"
              disabled={converting}
            />
            <div className="ic-quality-val">
              <input
                type="number"
                className="ic-quality-input"
                min={1}
                max={100}
                value={settings.quality}
                onChange={e => setQuality(Number(e.target.value))}
                aria-label="Quality value"
                disabled={converting}
              />
              <span className="ic-quality-pct">%</span>
            </div>
          </div>
        ) : (
          <p className="ic-quality-note">
            {isLossless
              ? 'Lossless format — quality setting has no effect'
              : 'Quality not applicable for this format'}
          </p>
        )}
      </section>

      {/* ── Resize ──────────────────────────────────────────────── */}
      <section className="ic-section">
        <div className="ic-resize-header">
          <p className="ic-section-label" style={{ marginBottom: 0 }}>Resize</p>
          <button
            type="button"
            role="switch"
            aria-checked={settings.resize}
            className={`ic-toggle${settings.resize ? ' ic-toggle--on' : ''}`}
            onClick={() => setResize(!settings.resize)}
            aria-label="Enable resize"
            disabled={converting}
          >
            <span className="ic-toggle__thumb" />
          </button>
        </div>

        <div className={`ic-resize-body${!settings.resize ? ' ic-resize-body--disabled' : ''}`}>
          <div className="ic-presets">
            {PRESETS.map(p => (
              <button
                key={p.value}
                type="button"
                className={`ic-preset-btn${settings.resizePreset === p.value ? ' ic-preset-btn--active' : ''}`}
                onClick={() => setResizePreset(p.value)}
                disabled={!settings.resize || converting}
                aria-pressed={settings.resizePreset === p.value}
              >
                {p.label}
              </button>
            ))}
            <button
              type="button"
              className={`ic-preset-btn${settings.resizePreset === 'custom' ? ' ic-preset-btn--active' : ''}`}
              onClick={() => setResizePreset('custom')}
              disabled={!settings.resize || converting}
              aria-pressed={settings.resizePreset === 'custom'}
            >
              Custom
            </button>
          </div>

          <div className="ic-resize-fields">
            <div className="ic-resize-col">
              <label className="ic-resize-label" htmlFor="ic-width">Width (px)</label>
              <input
                id="ic-width"
                type="number"
                className="ic-resize-input"
                placeholder="Auto"
                min={1}
                value={settings.width}
                onChange={e => setWidth(e.target.value)}
                readOnly={pixelInputsReadOnly}
                disabled={!settings.resize || converting}
                aria-readonly={pixelInputsReadOnly}
              />
            </div>

            <button
              type="button"
              className={`ic-link-btn${settings.lockAspectRatio ? ' ic-link-btn--locked' : ''}`}
              onClick={() => setLockAspectRatio(!settings.lockAspectRatio)}
              disabled={!settings.resize || converting}
              aria-label={settings.lockAspectRatio ? 'Unlock aspect ratio' : 'Lock aspect ratio'}
              title={settings.lockAspectRatio ? 'Aspect ratio locked' : 'Aspect ratio unlocked'}
            >
              {settings.lockAspectRatio ? (
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                  <rect x="5" y="11" width="14" height="10" rx="2" stroke="currentColor" strokeWidth="1.75"/>
                  <path d="M8 11V7a4 4 0 0 1 8 0v4" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round"/>
                </svg>
              ) : (
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                  <rect x="5" y="11" width="14" height="10" rx="2" stroke="currentColor" strokeWidth="1.75"/>
                  <path d="M8 11V7a4 4 0 1 1 8 0" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round"/>
                </svg>
              )}
            </button>

            <div className="ic-resize-col">
              <label className="ic-resize-label" htmlFor="ic-height">Height (px)</label>
              <input
                id="ic-height"
                type="number"
                className="ic-resize-input"
                placeholder="Auto"
                min={1}
                value={settings.height}
                onChange={e => setHeight(e.target.value)}
                readOnly={pixelInputsReadOnly}
                disabled={!settings.resize || converting}
                aria-readonly={pixelInputsReadOnly}
              />
            </div>
          </div>

          <label className="ic-option ic-upscale-option">
            <input
              type="checkbox"
              className="ic-checkbox"
              checked={settings.allowUpscale}
              disabled={!settings.resize || converting}
              onChange={e => setSetting('allowUpscale', e.target.checked)}
            />
            <span>Allow upscaling</span>
          </label>
        </div>
      </section>

      {/* ── Options ─────────────────────────────────────────────── */}
      <section className="ic-section">
        <p className="ic-section-label">Options</p>
        <div className="ic-options">
          {(
            [
              {
                key: 'stripMetadata' as const,
                label: 'Strip EXIF metadata',
                hint: 'Removes camera data, GPS location, etc.',
              },
              {
                key: 'optimizeForWeb' as const,
                label: 'Optimize for web',
                hint: 'Uses browser-optimal encoding settings',
              },
            ]
          ).map(({ key, label, hint }) => (
            <label key={key} className="ic-option" title={hint}>
              <input
                type="checkbox"
                className="ic-checkbox"
                checked={settings[key] as boolean}
                disabled={converting}
                onChange={e => setSetting(key, e.target.checked)}
              />
              <span>{label}</span>
            </label>
          ))}
        </div>
      </section>

      {/* ── Action ──────────────────────────────────────────────── */}
      <div className="ic-section ic-section--action">
        {done ? (
          <button
            type="button"
            className="ic-convert-btn ic-convert-btn--done"
            onClick={onDownload}
            disabled={!hasFiles}
          >
            <span>Download again</span>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              <polyline points="7 10 12 15 17 10" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              <line x1="12" y1="15" x2="12" y2="3" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
            </svg>
          </button>
        ) : (
          <button
            type="button"
            className="ic-convert-btn"
            onClick={onConvert}
            disabled={!hasFiles || converting}
            aria-label={convertBtnLabel}
          >
            {converting ? (
              <>
                <svg className="ic-spin" width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                  <path d="M21 12a9 9 0 1 1-6.219-8.56" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
                </svg>
                {overallProgress
                  ? `${overallProgress.done} / ${overallProgress.total}`
                  : 'Exporting…'}
              </>
            ) : (
              <>
                <span>Export images</span>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                  <path d="M12 3l1.5 4.5L18 9l-4.5 1.5L12 15l-1.5-4.5L6 9l4.5-1.5L12 3z" stroke="currentColor" strokeWidth="1.75" strokeLinejoin="round" fill="currentColor" fillOpacity="0.2"/>
                  <path d="M19 15l.75 2.25L22 18l-2.25.75L19 21l-.75-2.25L16 18l2.25-.75L19 15z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" fill="currentColor" fillOpacity="0.2"/>
                </svg>
              </>
            )}
          </button>
        )}

        {/* Estimated size hint (below the button, for lossless/non-quality formats) */}
        {showEstimate && !showQuality && estimatedSize !== null && (
          <p className="ic-est-hint">
            Estimated output: ~{formatFileSize(estimatedSize)}
          </p>
        )}
      </div>
    </div>
  );
}
