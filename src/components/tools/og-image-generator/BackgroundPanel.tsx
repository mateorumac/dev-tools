import { useRef } from 'react';
import { ACCEPT_ATTR, DECORATIONS, DECORATION_POSITIONS, type BackgroundMode, type LoadedImage, type OgSettings } from './logic';
import { ColorField } from './ColorField';

const MODES: { value: BackgroundMode; label: string }[] = [
  { value: 'solid', label: 'Solid' },
  { value: 'gradient', label: 'Gradient' },
  { value: 'image', label: 'Image' },
];

interface ImagePickerRowProps {
  id: string;
  label: string;
  image: LoadedImage | null;
  error: string | null;
  onSelect: (file: File) => void;
  onClear: () => void;
}

function ImagePickerRow({ id, label, image, error, onSelect, onClear }: ImagePickerRowProps) {
  const inputRef = useRef<HTMLInputElement>(null);

  return (
    <div className="og-field">
      <span className="og-field__label" id={`${id}-label`}>{label}</span>
      {!image ? (
        <button
          type="button"
          className="og-btn og-btn--ghost og-upload-btn"
          aria-describedby={`${id}-label`}
          onClick={() => inputRef.current?.click()}
        >
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path d="M12 16V4m0 0-4 4m4-4 4 4" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round"/>
            <path d="M4 16v3a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-3" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round"/>
          </svg>
          Choose image
        </button>
      ) : (
        <div className="og-upload-row">
          <img className="og-upload-thumb" src={image.url} alt="" />
          <span className="og-upload-name" title={image.name}>{image.name}</span>
          <button type="button" className="og-btn og-btn--ghost" onClick={() => inputRef.current?.click()}>
            Replace
          </button>
          <button type="button" className="og-btn og-btn--ghost og-btn--danger" onClick={onClear}>
            Remove
          </button>
        </div>
      )}
      <input
        ref={inputRef}
        type="file"
        accept={ACCEPT_ATTR}
        className="visually-hidden"
        aria-label={`Choose ${label.toLowerCase()} file`}
        onChange={e => {
          const file = e.target.files?.[0];
          if (file) onSelect(file);
          e.target.value = '';
        }}
      />
      <div aria-live="polite">
        {error && <p className="og-notice og-notice--error" role="alert">{error}</p>}
      </div>
    </div>
  );
}

interface BackgroundPanelProps {
  settings: OgSettings;
  onChange: <K extends keyof OgSettings>(key: K, value: OgSettings[K]) => void;
  background: LoadedImage | null;
  backgroundError: string | null;
  onSelectBackground: (file: File) => void;
  onClearBackground: () => void;
  logo: LoadedImage | null;
  logoError: string | null;
  onSelectLogo: (file: File) => void;
  onClearLogo: () => void;
}

export function BackgroundPanel({
  settings, onChange,
  background, backgroundError, onSelectBackground, onClearBackground,
  logo, logoError, onSelectLogo, onClearLogo,
}: BackgroundPanelProps) {
  return (
    <section className="og-panel" aria-labelledby="og-bg-title">
      <h2 className="og-panel__title" id="og-bg-title">Design</h2>
      <div className="og-settings">
        <div className="og-segment" role="radiogroup" aria-label="Background type">
          {MODES.map(m => (
            <button
              key={m.value}
              type="button"
              role="radio"
              aria-checked={settings.backgroundMode === m.value}
              className={`og-segment__btn${settings.backgroundMode === m.value ? ' og-segment__btn--active' : ''}`}
              onClick={() => onChange('backgroundMode', m.value)}
            >
              {m.label}
            </button>
          ))}
        </div>

        {settings.backgroundMode === 'solid' && (
          <ColorField
            id="og-bg-color" label="Background color" fallback="#0e0e0b"
            value={settings.bgColor}
            onChange={v => onChange('bgColor', v)}
          />
        )}

        {settings.backgroundMode === 'gradient' && (
          <>
            <div className="og-color-grid">
              <ColorField
                id="og-grad-start" label="Start color" fallback="#111827"
                value={settings.gradientStart}
                onChange={v => onChange('gradientStart', v)}
              />
              <ColorField
                id="og-grad-end" label="End color" fallback="#334155"
                value={settings.gradientEnd}
                onChange={v => onChange('gradientEnd', v)}
              />
            </div>
            <div className="og-field">
              <label className="og-field__label" htmlFor="og-grad-angle">
                Angle <span className="og-field__value">{settings.gradientAngle}°</span>
              </label>
              <input
                type="range" id="og-grad-angle" className="og-range"
                min={0} max={360} step={5}
                value={settings.gradientAngle}
                style={{ ['--range-val' as string]: `${(settings.gradientAngle / 360) * 100}%` }}
                onChange={e => onChange('gradientAngle', Number(e.target.value))}
              />
            </div>
          </>
        )}

        {settings.backgroundMode === 'image' && (
          <>
            <ImagePickerRow
              id="og-bg-image" label="Background image"
              image={background} error={backgroundError}
              onSelect={onSelectBackground} onClear={onClearBackground}
            />
            {!background && (
              <p className="og-field__hint">
                No image yet — the solid background color is used until you add one.
              </p>
            )}
            <div className="og-field">
              <label className="og-field__label" htmlFor="og-overlay">
                Darken overlay <span className="og-field__value">{settings.overlayOpacity}%</span>
              </label>
              <input
                type="range" id="og-overlay" className="og-range"
                min={0} max={80} step={1}
                value={settings.overlayOpacity}
                style={{ ['--range-val' as string]: `${(settings.overlayOpacity / 80) * 100}%` }}
                onChange={e => onChange('overlayOpacity', Number(e.target.value))}
              />
              <p className="og-field__hint">Keeps text readable on busy photos.</p>
            </div>
          </>
        )}

        <div className="og-field">
          <span className="og-field__label" id="og-decoration-label">Decoration</span>
          <div className="og-size-chips" role="radiogroup" aria-labelledby="og-decoration-label">
            {DECORATIONS.map(d => (
              <button
                key={d.id}
                type="button"
                role="radio"
                aria-checked={settings.decoration === d.id}
                className={`og-chip${settings.decoration === d.id ? ' og-chip--active' : ''}`}
                onClick={() => onChange('decoration', d.id)}
              >
                {d.label}
              </button>
            ))}
          </div>
        </div>

        {settings.decoration !== 'none' && (
          <>
            <div className="og-color-grid">
              <ColorField
                id="og-decoration-color" label="Decoration color" fallback="#f59e0b"
                value={settings.decorationColor}
                onChange={v => onChange('decorationColor', v)}
              />
              <div className="og-field">
                <label className="og-field__label" htmlFor="og-decoration-opacity">
                  Opacity <span className="og-field__value">{settings.decorationOpacity}%</span>
                </label>
                <input
                  type="range" id="og-decoration-opacity" className="og-range"
                  min={5} max={100} step={1}
                  value={settings.decorationOpacity}
                  style={{ ['--range-val' as string]: `${((settings.decorationOpacity - 5) / 95) * 100}%` }}
                  onChange={e => onChange('decorationOpacity', Number(e.target.value))}
                />
              </div>
            </div>

            <div className="og-color-grid">
              <div className="og-field">
                <label className="og-field__label" htmlFor="og-decoration-scale">
                  Size <span className="og-field__value">{settings.decorationScale}%</span>
                </label>
                <input
                  type="range" id="og-decoration-scale" className="og-range"
                  min={50} max={200} step={5}
                  value={settings.decorationScale}
                  style={{ ['--range-val' as string]: `${((settings.decorationScale - 50) / 150) * 100}%` }}
                  onChange={e => onChange('decorationScale', Number(e.target.value))}
                />
              </div>
              <div className="og-field">
                <label className="og-field__label" htmlFor="og-decoration-rotation">
                  Rotation <span className="og-field__value">{settings.decorationRotation}°</span>
                </label>
                <input
                  type="range" id="og-decoration-rotation" className="og-range"
                  min={0} max={360} step={5}
                  value={settings.decorationRotation}
                  style={{ ['--range-val' as string]: `${(settings.decorationRotation / 360) * 100}%` }}
                  onChange={e => onChange('decorationRotation', Number(e.target.value))}
                />
              </div>
            </div>

            <div className="og-field">
              <span className="og-field__label" id="og-decoration-position-label">Position</span>
              <div className="og-size-chips" role="radiogroup" aria-labelledby="og-decoration-position-label">
                {DECORATION_POSITIONS.map(p => (
                  <button
                    key={p.id}
                    type="button"
                    role="radio"
                    aria-checked={settings.decorationPosition === p.id}
                    className={`og-chip${settings.decorationPosition === p.id ? ' og-chip--active' : ''}`}
                    onClick={() => onChange('decorationPosition', p.id)}
                  >
                    {p.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="og-field">
              <label className="og-field__label" htmlFor="og-decoration-density">
                Density <span className="og-field__value">{settings.decorationDensity}/5</span>
              </label>
              <input
                type="range" id="og-decoration-density" className="og-range"
                min={1} max={5} step={1}
                value={settings.decorationDensity}
                style={{ ['--range-val' as string]: `${((settings.decorationDensity - 1) / 4) * 100}%` }}
                onChange={e => onChange('decorationDensity', Number(e.target.value))}
              />
            </div>
          </>
        )}

        <hr className="og-divider" />

        <ImagePickerRow
          id="og-logo" label="Logo (optional)"
          image={logo} error={logoError}
          onSelect={onSelectLogo} onClear={onClearLogo}
        />
      </div>
    </section>
  );
}
