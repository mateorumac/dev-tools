import {
  PALETTES, TRAFFIC_LIGHTS, WIDTH_PRESETS, isPresetAvailable,
  type FrameTheme, type LoadedImage, type OutputSize, type WidthPreset,
} from './logic';
import { formatBytes, getExtension } from '@/lib/files';

const FRAMES: { value: FrameTheme; label: string }[] = [
  { value: 'light', label: 'White' },
  { value: 'dark', label: 'Black' },
];

// Mini-window colors come from the same palette the export uses, so the
// picker previews exactly what gets rendered.
function frameArtVars(theme: FrameTheme): React.CSSProperties {
  const p = PALETTES[theme];
  return {
    '--frame-bar-top': p.barTop,
    '--frame-bar-bottom': p.barBottom,
    '--frame-body': p.body,
    '--frame-border': p.border,
    '--frame-dot-1': TRAFFIC_LIGHTS[0],
    '--frame-dot-2': TRAFFIC_LIGHTS[1],
    '--frame-dot-3': TRAFFIC_LIGHTS[2],
  } as React.CSSProperties;
}

interface SettingsPanelProps {
  image: LoadedImage | null;
  loadError: string | null;
  outputSize: OutputSize | null;
  fullWidth: number | null;
  frame: FrameTheme;
  onFrameChange: (frame: FrameTheme) => void;
  width: WidthPreset;
  onWidthChange: (width: WidthPreset) => void;
  onBrowse: () => void;
  onClear: () => void;
}

export function SettingsPanel({
  image, loadError, outputSize, fullWidth, frame, onFrameChange, width, onWidthChange, onBrowse, onClear,
}: SettingsPanelProps) {
  // A saved preset wider than this image falls back to Original (never upscale)
  const effectiveWidth = isPresetAvailable(width, fullWidth) ? width : 'original';
  const format = image ? (getExtension(image.name) || image.file.type.replace('image/', '')).toUpperCase() : null;

  return (
    <section className="mk-panel mk-settings-panel" aria-labelledby="mk-settings-title">
      <h2 className="mk-panel__title" id="mk-settings-title">Mockup</h2>
      <div className="mk-settings">
        {/* Screenshot — both states share one fixed height so nothing shifts on upload */}
        <div className="mk-field">
          <span className="mk-field__label" id="mk-image-label">Screenshot</span>
          <div className="mk-source">
            {!image ? (
              <button
                type="button"
                className="mk-source__empty"
                aria-describedby="mk-image-label"
                onClick={onBrowse}
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                  <path d="M12 16V4m0 0-4 4m4-4 4 4" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round"/>
                  <path d="M4 16v3a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-3" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round"/>
                </svg>
                <span className="mk-source__empty-title">Choose image</span>
                <span className="mk-field__hint">or drop it on the preview, or paste with Ctrl+V</span>
              </button>
            ) : (
              <>
                <div className="mk-source__file">
                  <img className="mk-source__thumb" src={image.url} alt="" />
                  <span className="mk-source__meta">
                    <span className="mk-source__name" title={image.name}>{image.name}</span>
                    <span className="mk-field__hint">{format} · {formatBytes(image.file.size)}</span>
                  </span>
                </div>
                <div className="mk-source__actions">
                  <button type="button" className="mk-btn mk-btn--ghost" onClick={onBrowse}>
                    Replace
                  </button>
                  <button type="button" className="mk-btn mk-btn--ghost mk-btn--danger" onClick={onClear}>
                    Remove
                  </button>
                </div>
              </>
            )}
          </div>
          <div aria-live="polite">
            {loadError && <p className="mk-notice mk-notice--error" role="alert">{loadError}</p>}
          </div>
        </div>

        {/* Frame — compact options, each with a mini window in that frame's colors */}
        <div className="mk-field">
          <span className="mk-field__label" id="mk-frame-label">Window frame</span>
          <div className="mk-frame-options" role="radiogroup" aria-labelledby="mk-frame-label">
            {FRAMES.map(f => (
              <button
                key={f.value}
                type="button"
                role="radio"
                aria-checked={frame === f.value}
                className={`mk-frame-option${frame === f.value ? ' mk-frame-option--active' : ''}`}
                onClick={() => onFrameChange(f.value)}
              >
                <span className="mk-frame-art" style={frameArtVars(f.value)} aria-hidden="true">
                  <span className="mk-frame-art__bar"><i /><i /><i /></span>
                </span>
                {f.label}
              </button>
            ))}
          </div>
        </div>

        {/* Export width — presets only downscale; wider-than-image ones are disabled */}
        <div className="mk-field">
          <span className="mk-field__label" id="mk-width-label">Export width</span>
          <div className="mk-segment" role="radiogroup" aria-labelledby="mk-width-label">
            {WIDTH_PRESETS.map(p => {
              const available = isPresetAvailable(p, fullWidth);
              const active = effectiveWidth === p;
              return (
                <button
                  key={p}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  disabled={!available}
                  title={available ? undefined : 'Wider than your screenshot. Presets never upscale.'}
                  className={`mk-segment__btn${active ? ' mk-segment__btn--active' : ''}`}
                  onClick={() => onWidthChange(p)}
                >
                  {p === 'original' ? 'Original' : `${p} px`}
                </button>
              );
            })}
          </div>
        </div>

        {/* Output facts — pinned to the panel bottom; em dashes hold the layout before upload */}
        <dl className="mk-details">
          <div className="mk-details__row">
            <dt>Screenshot</dt>
            <dd>{image ? `${image.width} × ${image.height} px` : '—'}</dd>
          </div>
          <div className="mk-details__row">
            <dt>Export size</dt>
            <dd>{outputSize ? `${outputSize.width} × ${outputSize.height} px` : '—'}</dd>
          </div>
        </dl>
      </div>
    </section>
  );
}
