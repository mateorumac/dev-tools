import { useRef } from 'react';
import {
  ACCEPT_ATTR, DECORATIONS, DECORATION_POSITIONS,
  type BackgroundMode, type DecorationLayer, type LoadedImage, type OgSettings,
} from './logic';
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
          <span className="og-field__label" id="og-decoration-label">Decorations</span>
          <p className="og-field__hint">Turn on any combination — each has its own color, position, and size.</p>
        </div>

        <div className="og-decoration-layers" role="group" aria-labelledby="og-decoration-label">
          {DECORATIONS.map(d => {
            const layer = settings.decorations.find(l => l.id === d.id);
            if (!layer) return null;
            const update = (patch: Partial<DecorationLayer>) => onChange(
              'decorations',
              settings.decorations.map(l => (l.id === d.id ? { ...l, ...patch } : l)),
            );

            return (
              <div key={d.id} className="og-decoration-layer">
                <button
                  type="button"
                  className={`og-decoration-layer__toggle${layer.enabled ? ' og-decoration-layer__toggle--active' : ''}`}
                  aria-pressed={layer.enabled}
                  aria-expanded={layer.enabled}
                  onClick={() => update({ enabled: !layer.enabled })}
                >
                  <span className="og-decoration-layer__name">{d.label}</span>
                  <span className="og-decoration-layer__state">{layer.enabled ? 'On' : 'Off'}</span>
                </button>

                <div
                  className={`og-decoration-layer__body-wrap${layer.enabled ? ' og-decoration-layer__body-wrap--open' : ''}`}
                  inert={!layer.enabled}
                >
                  <div className="og-decoration-layer__body">
                    <div className="og-color-grid">
                      <ColorField
                        id={`og-decoration-${d.id}-color`} label="Color" fallback="#f59e0b"
                        value={layer.color}
                        onChange={v => update({ color: v })}
                      />
                      <div className="og-field">
                        <label className="og-field__label" htmlFor={`og-decoration-${d.id}-opacity`}>
                          Opacity <span className="og-field__value">{layer.opacity}%</span>
                        </label>
                        <input
                          type="range" id={`og-decoration-${d.id}-opacity`} className="og-range"
                          min={5} max={100} step={1}
                          value={layer.opacity}
                          style={{ ['--range-val' as string]: `${((layer.opacity - 5) / 95) * 100}%` }}
                          onChange={e => update({ opacity: Number(e.target.value) })}
                        />
                      </div>
                    </div>

                    <div className="og-color-grid">
                      <div className="og-field">
                        <label className="og-field__label" htmlFor={`og-decoration-${d.id}-scale`}>
                          Size <span className="og-field__value">{layer.scale}%</span>
                        </label>
                        <input
                          type="range" id={`og-decoration-${d.id}-scale`} className="og-range"
                          min={5} max={200} step={5}
                          value={layer.scale}
                          style={{ ['--range-val' as string]: `${((layer.scale - 5) / 195) * 100}%` }}
                          onChange={e => update({ scale: Number(e.target.value) })}
                        />
                      </div>
                      <div className="og-field">
                        <label className="og-field__label" htmlFor={`og-decoration-${d.id}-rotation`}>
                          Rotation <span className="og-field__value">{layer.rotation}°</span>
                        </label>
                        <input
                          type="range" id={`og-decoration-${d.id}-rotation`} className="og-range"
                          min={0} max={360} step={5}
                          value={layer.rotation}
                          style={{ ['--range-val' as string]: `${(layer.rotation / 360) * 100}%` }}
                          onChange={e => update({ rotation: Number(e.target.value) })}
                        />
                      </div>
                    </div>

                    <div className="og-field">
                      <span className="og-field__label" id={`og-decoration-${d.id}-position-label`}>Position</span>
                      <div className="og-size-chips" role="radiogroup" aria-labelledby={`og-decoration-${d.id}-position-label`}>
                        {DECORATION_POSITIONS.map(p => (
                          <button
                            key={p.id}
                            type="button"
                            role="radio"
                            aria-checked={layer.position === p.id}
                            className={`og-chip${layer.position === p.id ? ' og-chip--active' : ''}`}
                            onClick={() => update({ position: p.id })}
                          >
                            {p.label}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="og-field">
                      <label className="og-field__label" htmlFor={`og-decoration-${d.id}-density`}>
                        Density <span className="og-field__value">{layer.density}/5</span>
                      </label>
                      <input
                        type="range" id={`og-decoration-${d.id}-density`} className="og-range"
                        min={1} max={5} step={1}
                        value={layer.density}
                        style={{ ['--range-val' as string]: `${((layer.density - 1) / 4) * 100}%` }}
                        onChange={e => update({ density: Number(e.target.value) })}
                      />
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        <hr className="og-divider" />

        <ImagePickerRow
          id="og-logo" label="Logo"
          image={logo} error={logoError}
          onSelect={onSelectLogo} onClear={onClearLogo}
        />
      </div>
    </section>
  );
}
