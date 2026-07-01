import type { SeoFields } from './logic';
import { titleStatus, descriptionStatus, isAbsoluteUrl } from './logic';

interface Props {
  fields: SeoFields;
  advancedOpen: boolean;
  onField: <K extends keyof SeoFields>(key: K, value: SeoFields[K]) => void;
  onAdvancedToggle: () => void;
  onReset: () => void;
}

const OG_TYPES: { value: SeoFields['ogType']; label: string }[] = [
  { value: 'website', label: 'Website' },
  { value: 'article', label: 'Article' },
  { value: 'product', label: 'Product' },
];

const TWITTER_CARDS: { value: SeoFields['twitterCard']; label: string }[] = [
  { value: 'summary_large_image', label: 'Large image' },
  { value: 'summary', label: 'Summary' },
];

function CharCounter({ value, good, max }: { value: string; good: [number, number]; max: number }) {
  const len = value.length;
  const status = len === 0 ? 'empty' : (len >= good[0] && len <= good[1] ? 'good' : 'warn');
  return (
    <span className={`sp-char-counter sp-char-counter--${status}`} aria-label={`${len} of ${max} characters`}>
      {len}/{max}
    </span>
  );
}

function FieldLabel({ htmlFor, label, hint }: { htmlFor: string; label: string; hint?: string }) {
  return (
    <div className="sp-field-label-row">
      <label className="sp-label" htmlFor={htmlFor}>{label}</label>
      {hint && <span className="sp-field-hint">{hint}</span>}
    </div>
  );
}

function HintLine({ type, children }: { type: 'warn' | 'info'; children: React.ReactNode }) {
  return (
    <p className={`sp-hint-line sp-hint-line--${type}`}>{children}</p>
  );
}

export function InputForm({ fields, advancedOpen, onField, onAdvancedToggle, onReset }: Props) {
  const tStatus = titleStatus(fields.title);
  const dStatus = descriptionStatus(fields.description);
  const urlValid = fields.url ? isAbsoluteUrl(fields.url) : true;
  const ogImageValid = fields.ogImage ? isAbsoluteUrl(fields.ogImage) : true;

  return (
    <div className="sp-card sp-form">

      {/* ── Page Essentials ─────────────────────────────────────────── */}
      <section className="sp-section">
        <p className="sp-section-label"><span className="sp-section-num" aria-hidden="true">1</span>Page essentials</p>

        <div className="sp-field">
          <div className="sp-field-label-row">
            <label className="sp-label" htmlFor="sp-title">Page title</label>
            <CharCounter value={fields.title} good={[30, 60]} max={60} />
          </div>
          <input
            id="sp-title"
            type="text"
            className="sp-input"
            placeholder="My Awesome Page"
            value={fields.title}
            onChange={e => onField('title', e.target.value)}
            maxLength={120}
          />
          {tStatus === 'warn' && fields.title && (
            <HintLine type="warn">
              {fields.title.length < 30
                ? 'Too short — aim for 30–60 characters'
                : 'Too long — Google truncates after ~60 characters'}
            </HintLine>
          )}
        </div>

        <div className="sp-field">
          <div className="sp-field-label-row">
            <label className="sp-label" htmlFor="sp-desc">Meta description</label>
            <CharCounter value={fields.description} good={[70, 160]} max={160} />
          </div>
          <textarea
            id="sp-desc"
            className="sp-textarea"
            placeholder="A clear, compelling description of this page for search results."
            rows={3}
            value={fields.description}
            onChange={e => onField('description', e.target.value)}
            maxLength={320}
          />
          {dStatus === 'warn' && fields.description && (
            <HintLine type="warn">
              {fields.description.length < 70
                ? 'Too short — aim for 70–160 characters'
                : 'Too long — Google truncates after ~160 characters'}
            </HintLine>
          )}
        </div>

        <div className="sp-field">
          <FieldLabel htmlFor="sp-url" label="Canonical URL" />
          <input
            id="sp-url"
            type="url"
            className="sp-input"
            placeholder="https://example.com/page"
            value={fields.url}
            onChange={e => onField('url', e.target.value)}
          />
          {fields.url && !urlValid && (
            <HintLine type="warn">Use a full https:// URL for the canonical tag to be valid</HintLine>
          )}
        </div>

        <div className="sp-field">
          <FieldLabel htmlFor="sp-site-name" label="Site name" />
          <input
            id="sp-site-name"
            type="text"
            className="sp-input"
            placeholder="Acme Corp"
            value={fields.siteName}
            onChange={e => onField('siteName', e.target.value)}
          />
        </div>
      </section>

      <div className="sp-divider" />

      {/* ── Social / Open Graph ─────────────────────────────────────── */}
      <section className="sp-section">
        <p className="sp-section-label"><span className="sp-section-num" aria-hidden="true">2</span>Social / Open Graph</p>

        <div className="sp-field">
          <FieldLabel htmlFor="sp-og-image" label="Social image URL" hint="1200×630 recommended" />
          <input
            id="sp-og-image"
            type="url"
            className="sp-input"
            placeholder="https://example.com/og-image.png"
            value={fields.ogImage}
            onChange={e => onField('ogImage', e.target.value)}
          />
          {!fields.ogImage && (
            <HintLine type="info">Without a social image, shares will show no preview</HintLine>
          )}
          {fields.ogImage && !ogImageValid && (
            <HintLine type="warn">Use a full https:// URL for social images</HintLine>
          )}
        </div>

        <div className="sp-field">
          <p className="sp-label">OG type</p>
          <div className="sp-seg">
            {OG_TYPES.map(t => (
              <button
                key={t.value}
                type="button"
                className={`sp-seg__btn${fields.ogType === t.value ? ' sp-seg__btn--active' : ''}`}
                onClick={() => onField('ogType', t.value)}
                aria-pressed={fields.ogType === t.value}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>

        <div className="sp-field">
          <p className="sp-label">Twitter card</p>
          <div className="sp-seg">
            {TWITTER_CARDS.map(t => (
              <button
                key={t.value}
                type="button"
                className={`sp-seg__btn${fields.twitterCard === t.value ? ' sp-seg__btn--active' : ''}`}
                onClick={() => onField('twitterCard', t.value)}
                aria-pressed={fields.twitterCard === t.value}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>

        <div className="sp-field">
          <FieldLabel htmlFor="sp-twitter" label="Twitter / X handle" />
          <div className="sp-input-prefix-wrap">
            <span className="sp-input-prefix" aria-hidden="true">@</span>
            <input
              id="sp-twitter"
              type="text"
              className="sp-input sp-input--prefixed"
              placeholder="yourhandle"
              value={fields.twitterHandle.replace(/^@/, '')}
              onChange={e => onField('twitterHandle', e.target.value.replace(/^@/, ''))}
            />
          </div>
        </div>
      </section>

      <div className="sp-divider sp-divider--tight sp-divider--tight-below" />

      {/* ── Advanced ─────────────────────────────────────────────────── */}
      <section className="sp-section sp-section--advanced">
        <button
          type="button"
          className="sp-advanced-toggle"
          onClick={onAdvancedToggle}
          aria-expanded={advancedOpen}
        >
          <span className="sp-section-label" style={{ marginBottom: 0, display: 'flex', alignItems: 'center' }}>
            <span className="sp-section-num" aria-hidden="true">3</span>Advanced
          </span>
          <svg
            className={`sp-chevron${advancedOpen ? ' sp-chevron--open' : ''}`}
            width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true"
          >
            <path d="M6 9l6 6 6-6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        </button>

        {advancedOpen && (
          <div className="sp-advanced-body">
            <div className="sp-field">
              <p className="sp-label">Robots</p>
              <div className="sp-checks">
                <label className="sp-check">
                  <input
                    type="checkbox"
                    className="sp-checkbox"
                    checked={fields.noindex}
                    onChange={e => onField('noindex', e.target.checked)}
                  />
                  <span>noindex</span>
                </label>
                <label className="sp-check">
                  <input
                    type="checkbox"
                    className="sp-checkbox"
                    checked={fields.nofollow}
                    onChange={e => onField('nofollow', e.target.checked)}
                  />
                  <span>nofollow</span>
                </label>
              </div>
            </div>

            <div className="sp-field">
              <FieldLabel htmlFor="sp-locale" label="Locale" hint="e.g. en-US" />
              <input
                id="sp-locale"
                type="text"
                className="sp-input"
                placeholder="en-US"
                value={fields.locale}
                onChange={e => onField('locale', e.target.value)}
              />
            </div>
          </div>
        )}
      </section>

      {/* ── Reset ───────────────────────────────────────────────────── */}
      <div className="sp-form-footer">
        <button type="button" className="sp-reset-btn" onClick={onReset}>
          Clear all fields
        </button>
      </div>

    </div>
  );
}
