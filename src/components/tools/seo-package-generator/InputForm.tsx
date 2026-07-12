import { CustomSelect } from '@/components/ui/react/CustomSelect';
import { CustomDatePicker } from '@/components/ui/react/CustomDatePicker';
import type { BreadcrumbItem, FaqItem, SchemaType, SeoFields } from './logic';
import { titleStatus, descriptionStatus, isAbsoluteUrl } from './logic';

interface Props {
  fields: SeoFields;
  advancedOpen: boolean;
  schemaOpen: boolean;
  onField: <K extends keyof SeoFields>(key: K, value: SeoFields[K]) => void;
  onAdvancedToggle: () => void;
  onSchemaToggle: () => void;
  onReset: () => void;
  onAddFaqItem: () => void;
  onUpdateFaqItem: (index: number, item: FaqItem) => void;
  onRemoveFaqItem: (index: number) => void;
  onAddBreadcrumbItem: () => void;
  onUpdateBreadcrumbItem: (index: number, item: BreadcrumbItem) => void;
  onRemoveBreadcrumbItem: (index: number) => void;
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

const SCHEMA_TYPE_OPTIONS: { value: SchemaType; label: string }[] = [
  { value: 'WebPage', label: 'Web Page' },
  { value: 'Article', label: 'Article' },
  { value: 'Product', label: 'Product' },
  { value: 'Organization', label: 'Organization' },
  { value: 'LocalBusiness', label: 'Local Business' },
  { value: 'SoftwareApplication', label: 'Software Application' },
  { value: 'FAQPage', label: 'FAQ Page' },
  { value: 'BreadcrumbList', label: 'Breadcrumb List' },
];

const AVAILABILITY_OPTIONS: { value: string; label: string }[] = [
  { value: 'InStock', label: 'In stock' },
  { value: 'OutOfStock', label: 'Out of stock' },
  { value: 'PreOrder', label: 'Pre-order' },
  { value: 'Discontinued', label: 'Discontinued' },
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

function SchemaFields({ fields, onField, onAddFaqItem, onUpdateFaqItem, onRemoveFaqItem, onAddBreadcrumbItem, onUpdateBreadcrumbItem, onRemoveBreadcrumbItem }: {
  fields: SeoFields;
  onField: <K extends keyof SeoFields>(key: K, value: SeoFields[K]) => void;
  onAddFaqItem: () => void;
  onUpdateFaqItem: (index: number, item: FaqItem) => void;
  onRemoveFaqItem: (index: number) => void;
  onAddBreadcrumbItem: () => void;
  onUpdateBreadcrumbItem: (index: number, item: BreadcrumbItem) => void;
  onRemoveBreadcrumbItem: (index: number) => void;
}) {
  switch (fields.schemaType) {
    case 'Article':
      return (
        <>
          <div className="sp-field">
            <FieldLabel htmlFor="sp-article-author" label="Author" />
            <input
              id="sp-article-author"
              type="text"
              className="sp-input"
              placeholder="Jane Doe"
              value={fields.articleAuthor}
              onChange={e => onField('articleAuthor', e.target.value)}
            />
          </div>
          <div className="sp-field-row">
            <div className="sp-field">
              <FieldLabel htmlFor="sp-article-published" label="Published date" />
              <CustomDatePicker
                id="sp-article-published"
                value={fields.articlePublishedTime}
                onChange={v => onField('articlePublishedTime', v)}
              />
            </div>
            <div className="sp-field">
              <FieldLabel htmlFor="sp-article-modified" label="Modified date" />
              <CustomDatePicker
                id="sp-article-modified"
                value={fields.articleModifiedTime}
                onChange={v => onField('articleModifiedTime', v)}
              />
            </div>
          </div>
          <div className="sp-field">
            <FieldLabel htmlFor="sp-article-section" label="Section" />
            <input
              id="sp-article-section"
              type="text"
              className="sp-input"
              placeholder="Technology"
              value={fields.articleSection}
              onChange={e => onField('articleSection', e.target.value)}
            />
          </div>
        </>
      );

    case 'Product':
      return (
        <>
          <div className="sp-field-row">
            <div className="sp-field">
              <FieldLabel htmlFor="sp-product-price" label="Price" />
              <input
                id="sp-product-price"
                type="text"
                className="sp-input"
                placeholder="29.99"
                value={fields.productPrice}
                onChange={e => onField('productPrice', e.target.value)}
              />
            </div>
            <div className="sp-field">
              <FieldLabel htmlFor="sp-product-currency" label="Currency" />
              <input
                id="sp-product-currency"
                type="text"
                className="sp-input"
                placeholder="USD"
                value={fields.productCurrency}
                onChange={e => onField('productCurrency', e.target.value.toUpperCase())}
                maxLength={3}
              />
            </div>
          </div>
          <div className="sp-field">
            <p className="sp-label">Availability</p>
            <div className="sp-seg">
              {AVAILABILITY_OPTIONS.map(o => (
                <button
                  key={o.value}
                  type="button"
                  className={`sp-seg__btn${fields.productAvailability === o.value ? ' sp-seg__btn--active' : ''}`}
                  onClick={() => onField('productAvailability', o.value)}
                  aria-pressed={fields.productAvailability === o.value}
                >
                  {o.label}
                </button>
              ))}
            </div>
          </div>
          <div className="sp-field">
            <FieldLabel htmlFor="sp-product-brand" label="Brand" />
            <input
              id="sp-product-brand"
              type="text"
              className="sp-input"
              placeholder="Acme"
              value={fields.productBrand}
              onChange={e => onField('productBrand', e.target.value)}
            />
          </div>
        </>
      );

    case 'Organization':
      return (
        <>
          <div className="sp-field">
            <FieldLabel htmlFor="sp-org-logo" label="Logo URL" />
            <input
              id="sp-org-logo"
              type="url"
              className="sp-input"
              placeholder="https://example.com/logo.png"
              value={fields.orgLogo}
              onChange={e => onField('orgLogo', e.target.value)}
            />
          </div>
          <div className="sp-field">
            <FieldLabel htmlFor="sp-org-phone" label="Phone" />
            <input
              id="sp-org-phone"
              type="text"
              className="sp-input"
              placeholder="+1 555 123 4567"
              value={fields.orgPhone}
              onChange={e => onField('orgPhone', e.target.value)}
            />
          </div>
        </>
      );

    case 'LocalBusiness':
      return (
        <>
          <div className="sp-field">
            <FieldLabel htmlFor="sp-org-logo" label="Logo / photo URL" />
            <input
              id="sp-org-logo"
              type="url"
              className="sp-input"
              placeholder="https://example.com/photo.png"
              value={fields.orgLogo}
              onChange={e => onField('orgLogo', e.target.value)}
            />
          </div>
          <div className="sp-field">
            <FieldLabel htmlFor="sp-org-phone" label="Phone" />
            <input
              id="sp-org-phone"
              type="text"
              className="sp-input"
              placeholder="+1 555 123 4567"
              value={fields.orgPhone}
              onChange={e => onField('orgPhone', e.target.value)}
            />
          </div>
          <div className="sp-field">
            <FieldLabel htmlFor="sp-org-street" label="Street address" />
            <input
              id="sp-org-street"
              type="text"
              className="sp-input"
              placeholder="123 Main St"
              value={fields.orgStreetAddress}
              onChange={e => onField('orgStreetAddress', e.target.value)}
            />
          </div>
          <div className="sp-field-row">
            <div className="sp-field">
              <FieldLabel htmlFor="sp-org-locality" label="City" />
              <input
                id="sp-org-locality"
                type="text"
                className="sp-input"
                placeholder="Springfield"
                value={fields.orgAddressLocality}
                onChange={e => onField('orgAddressLocality', e.target.value)}
              />
            </div>
            <div className="sp-field">
              <FieldLabel htmlFor="sp-org-region" label="State / region" />
              <input
                id="sp-org-region"
                type="text"
                className="sp-input"
                placeholder="IL"
                value={fields.orgAddressRegion}
                onChange={e => onField('orgAddressRegion', e.target.value)}
              />
            </div>
          </div>
          <div className="sp-field-row">
            <div className="sp-field">
              <FieldLabel htmlFor="sp-org-postal" label="Postal code" />
              <input
                id="sp-org-postal"
                type="text"
                className="sp-input"
                placeholder="62704"
                value={fields.orgPostalCode}
                onChange={e => onField('orgPostalCode', e.target.value)}
              />
            </div>
            <div className="sp-field">
              <FieldLabel htmlFor="sp-org-country" label="Country" />
              <input
                id="sp-org-country"
                type="text"
                className="sp-input"
                placeholder="US"
                value={fields.orgAddressCountry}
                onChange={e => onField('orgAddressCountry', e.target.value)}
              />
            </div>
          </div>
        </>
      );

    case 'SoftwareApplication':
      return (
        <>
          <div className="sp-field">
            <FieldLabel htmlFor="sp-app-category" label="Application category" hint="e.g. BusinessApplication" />
            <input
              id="sp-app-category"
              type="text"
              className="sp-input"
              placeholder="BusinessApplication"
              value={fields.appCategory}
              onChange={e => onField('appCategory', e.target.value)}
            />
          </div>
          <div className="sp-field">
            <FieldLabel htmlFor="sp-app-os" label="Operating system" />
            <input
              id="sp-app-os"
              type="text"
              className="sp-input"
              placeholder="Web, iOS, Android"
              value={fields.appOperatingSystem}
              onChange={e => onField('appOperatingSystem', e.target.value)}
            />
          </div>
          <div className="sp-field-row">
            <div className="sp-field">
              <FieldLabel htmlFor="sp-product-price" label="Price" />
              <input
                id="sp-product-price"
                type="text"
                className="sp-input"
                placeholder="0 for free"
                value={fields.productPrice}
                onChange={e => onField('productPrice', e.target.value)}
              />
            </div>
            <div className="sp-field">
              <FieldLabel htmlFor="sp-product-currency" label="Currency" />
              <input
                id="sp-product-currency"
                type="text"
                className="sp-input"
                placeholder="USD"
                value={fields.productCurrency}
                onChange={e => onField('productCurrency', e.target.value.toUpperCase())}
                maxLength={3}
              />
            </div>
          </div>
        </>
      );

    case 'FAQPage':
      return (
        <div className="sp-field" id="sp-faq-items" tabIndex={-1}>
          <p className="sp-label">Questions &amp; answers</p>
          <div className="sp-repeater">
            {fields.faqItems.map((item, i) => (
              <div className="sp-repeater__row" key={i}>
                <div className="sp-repeater__inputs">
                  <input
                    type="text"
                    className="sp-input"
                    placeholder="Question"
                    value={item.q}
                    onChange={e => onUpdateFaqItem(i, { ...item, q: e.target.value })}
                  />
                  <input
                    type="text"
                    className="sp-input"
                    placeholder="Answer"
                    value={item.a}
                    onChange={e => onUpdateFaqItem(i, { ...item, a: e.target.value })}
                  />
                </div>
                <button
                  type="button"
                  className="sp-repeater__remove"
                  onClick={() => onRemoveFaqItem(i)}
                  aria-label={`Remove question ${i + 1}`}
                >
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                    <path d="M18 6L6 18M6 6l12 12" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
                  </svg>
                </button>
              </div>
            ))}
          </div>
          <button type="button" className="sp-repeater__add" onClick={onAddFaqItem}>
            + Add question
          </button>
        </div>
      );

    case 'BreadcrumbList':
      return (
        <div className="sp-field" id="sp-breadcrumb-items" tabIndex={-1}>
          <p className="sp-label">Breadcrumb trail</p>
          <div className="sp-repeater">
            {fields.breadcrumbItems.map((item, i) => (
              <div className="sp-repeater__row" key={i}>
                <div className="sp-repeater__inputs">
                  <input
                    type="text"
                    className="sp-input"
                    placeholder="Label"
                    value={item.name}
                    onChange={e => onUpdateBreadcrumbItem(i, { ...item, name: e.target.value })}
                  />
                  <input
                    type="url"
                    className="sp-input"
                    placeholder="https://example.com/page"
                    value={item.url}
                    onChange={e => onUpdateBreadcrumbItem(i, { ...item, url: e.target.value })}
                  />
                </div>
                <button
                  type="button"
                  className="sp-repeater__remove"
                  onClick={() => onRemoveBreadcrumbItem(i)}
                  aria-label={`Remove breadcrumb ${i + 1}`}
                >
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                    <path d="M18 6L6 18M6 6l12 12" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
                  </svg>
                </button>
              </div>
            ))}
          </div>
          <button type="button" className="sp-repeater__add" onClick={onAddBreadcrumbItem}>
            + Add breadcrumb
          </button>
        </div>
      );

    case 'WebPage':
    default:
      return <HintLine type="info">No additional fields needed for a generic web page.</HintLine>;
  }
}

export function InputForm({
  fields,
  advancedOpen,
  schemaOpen,
  onField,
  onAdvancedToggle,
  onSchemaToggle,
  onReset,
  onAddFaqItem,
  onUpdateFaqItem,
  onRemoveFaqItem,
  onAddBreadcrumbItem,
  onUpdateBreadcrumbItem,
  onRemoveBreadcrumbItem,
}: Props) {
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

        {fields.ogImage && ogImageValid && (
          <>
            <div className="sp-field">
              <FieldLabel htmlFor="sp-og-image-alt" label="Image alt text" />
              <input
                id="sp-og-image-alt"
                type="text"
                className="sp-input"
                placeholder="Describe the image for screen readers"
                value={fields.ogImageAlt}
                onChange={e => onField('ogImageAlt', e.target.value)}
              />
            </div>
            <div className="sp-field-row">
              <div className="sp-field">
                <FieldLabel htmlFor="sp-og-image-width" label="Width (px)" />
                <input
                  id="sp-og-image-width"
                  type="text"
                  inputMode="numeric"
                  className="sp-input"
                  placeholder="1200"
                  value={fields.ogImageWidth}
                  onChange={e => onField('ogImageWidth', e.target.value.replace(/\D/g, ''))}
                />
              </div>
              <div className="sp-field">
                <FieldLabel htmlFor="sp-og-image-height" label="Height (px)" />
                <input
                  id="sp-og-image-height"
                  type="text"
                  inputMode="numeric"
                  className="sp-input"
                  placeholder="630"
                  value={fields.ogImageHeight}
                  onChange={e => onField('ogImageHeight', e.target.value.replace(/\D/g, ''))}
                />
              </div>
            </div>
          </>
        )}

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

        {fields.ogType === 'article' && fields.schemaType !== 'Article' && (
          <HintLine type="info">
            Select the Article schema type in Structured data (section 4) to add author, dates and section details.
          </HintLine>
        )}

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

        <div className={`sp-advanced-body-wrap${advancedOpen ? ' sp-advanced-body-wrap--open' : ''}`} inert={!advancedOpen}>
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

            <div className="sp-divider sp-divider--tight" />

            <p className="sp-label" style={{ marginBottom: 0 }}>Icons &amp; PWA</p>

            <div className="sp-field">
              <FieldLabel htmlFor="sp-favicon-url" label="Favicon URL" />
              <input
                id="sp-favicon-url"
                type="url"
                className="sp-input"
                placeholder="https://example.com/favicon.ico"
                value={fields.faviconUrl}
                onChange={e => onField('faviconUrl', e.target.value)}
              />
            </div>

            <div className="sp-field">
              <FieldLabel htmlFor="sp-apple-touch-icon" label="Apple touch icon" />
              <input
                id="sp-apple-touch-icon"
                type="url"
                className="sp-input"
                placeholder="https://example.com/apple-touch-icon.png"
                value={fields.appleTouchIcon}
                onChange={e => onField('appleTouchIcon', e.target.value)}
              />
            </div>

            <div className="sp-field">
              <FieldLabel htmlFor="sp-web-manifest" label="Web manifest" />
              <input
                id="sp-web-manifest"
                type="url"
                className="sp-input"
                placeholder="https://example.com/site.webmanifest"
                value={fields.webManifest}
                onChange={e => onField('webManifest', e.target.value)}
              />
            </div>

            <div className="sp-field-row">
              <div className="sp-field">
                <FieldLabel htmlFor="sp-theme-color" label="Theme color" />
                <input
                  id="sp-theme-color"
                  type="text"
                  className="sp-input"
                  placeholder="#047857"
                  value={fields.themeColor}
                  onChange={e => onField('themeColor', e.target.value)}
                />
              </div>
              <div className="sp-field">
                <p className="sp-label">Color scheme</p>
                <div className="sp-seg">
                  {['light', 'dark', 'light dark'].map(v => (
                    <button
                      key={v}
                      type="button"
                      className={`sp-seg__btn${fields.colorScheme === v ? ' sp-seg__btn--active' : ''}`}
                      onClick={() => onField('colorScheme', v)}
                      aria-pressed={fields.colorScheme === v}
                    >
                      {v}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="sp-divider sp-divider--tight" />

      {/* ── Structured Data ─────────────────────────────────────────── */}
      <section className="sp-section sp-section--advanced">
        <button
          type="button"
          className="sp-advanced-toggle"
          onClick={onSchemaToggle}
          aria-expanded={schemaOpen}
        >
          <span className="sp-section-label" style={{ marginBottom: 0, display: 'flex', alignItems: 'center' }}>
            <span className="sp-section-num" aria-hidden="true">4</span>Structured data
          </span>
          <svg
            className={`sp-chevron${schemaOpen ? ' sp-chevron--open' : ''}`}
            width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true"
          >
            <path d="M6 9l6 6 6-6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        </button>

        <div className={`sp-advanced-body-wrap${schemaOpen ? ' sp-advanced-body-wrap--open' : ''}`} inert={!schemaOpen}>
          <div className="sp-advanced-body">
            <div className="sp-field">
              <FieldLabel htmlFor="sp-schema-type" label="Schema type" />
              <CustomSelect
                id="sp-schema-type"
                value={fields.schemaType}
                options={SCHEMA_TYPE_OPTIONS}
                onChange={v => onField('schemaType', v as SchemaType)}
              />
            </div>

            <SchemaFields
              fields={fields}
              onField={onField}
              onAddFaqItem={onAddFaqItem}
              onUpdateFaqItem={onUpdateFaqItem}
              onRemoveFaqItem={onRemoveFaqItem}
              onAddBreadcrumbItem={onAddBreadcrumbItem}
              onUpdateBreadcrumbItem={onUpdateBreadcrumbItem}
              onRemoveBreadcrumbItem={onRemoveBreadcrumbItem}
            />
          </div>
        </div>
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
