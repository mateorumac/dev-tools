import { TITLE_MAX, SUBTITLE_MAX, BRAND_MAX, FONTS, type OgSettings } from './logic';
import { ColorField } from './ColorField';

interface TextPanelProps {
  settings: OgSettings;
  warning: string | null;
  onChange: <K extends keyof OgSettings>(key: K, value: OgSettings[K]) => void;
}

export function TextPanel({ settings, warning, onChange }: TextPanelProps) {
  return (
    <section className="og-panel" aria-labelledby="og-text-title">
      <h2 className="og-panel__title" id="og-text-title">Content</h2>
      <div className="og-settings">
        <div className="og-field">
          <label className="og-field__label" htmlFor="og-title-input">
            Title <span className="og-field__value">{settings.title.length}/{TITLE_MAX}</span>
          </label>
          <textarea
            id="og-title-input"
            className="og-input og-input--multiline"
            rows={2}
            maxLength={TITLE_MAX}
            value={settings.title}
            onChange={e => onChange('title', e.target.value)}
            placeholder="Your page title"
          />
        </div>
        <div aria-live="polite">
          {warning && <p className="og-notice og-notice--warning">{warning}</p>}
        </div>

        <div className="og-field">
          <label className="og-field__label" htmlFor="og-subtitle-input">
            Subtitle <span className="og-field__value">{settings.subtitle.length}/{SUBTITLE_MAX}</span>
          </label>
          <textarea
            id="og-subtitle-input"
            className="og-input og-input--multiline"
            rows={2}
            maxLength={SUBTITLE_MAX}
            value={settings.subtitle}
            onChange={e => onChange('subtitle', e.target.value)}
            placeholder="A short description of the page"
          />
        </div>

        <div className="og-field">
          <label className="og-field__label" htmlFor="og-brand-input">Brand / site name</label>
          <input
            type="text"
            id="og-brand-input"
            className="og-input"
            maxLength={BRAND_MAX}
            value={settings.brand}
            onChange={e => onChange('brand', e.target.value)}
            placeholder="yoursite.com"
          />
          <p className="og-field__hint">Shown in the brand row, in the accent color.</p>
        </div>

        <div className="og-field">
          <span className="og-field__label" id="og-font-label">Font</span>
          <div className="og-segment" role="radiogroup" aria-labelledby="og-font-label">
            {FONTS.map(f => (
              <button
                key={f.id}
                type="button"
                role="radio"
                aria-checked={settings.fontFamily === f.id}
                className={`og-segment__btn og-segment__btn--font-${f.id}${settings.fontFamily === f.id ? ' og-segment__btn--active' : ''}`}
                onClick={() => onChange('fontFamily', f.id)}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>

        <div className="og-color-grid">
          <ColorField
            id="og-text-color" label="Text color" fallback="#ffffff"
            value={settings.textColor}
            onChange={v => onChange('textColor', v)}
          />
          <ColorField
            id="og-accent-color" label="Accent color" fallback="#f59e0b"
            value={settings.accentColor}
            onChange={v => onChange('accentColor', v)}
          />
        </div>
      </div>
    </section>
  );
}
