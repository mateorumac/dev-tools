import type { LegalFields, PaymentProcessor, AnalyticsProvider, EntityType } from './logic';
import { JURISDICTIONS, isValidEmail, isAbsoluteUrl } from './logic';
import { CustomSelect } from '@/components/ui/react/CustomSelect';
import { CustomDatePicker } from '@/components/ui/react/CustomDatePicker';

const PRESET_OPTIONS = [
  { value: 'saas',      label: 'SaaS' },
  { value: 'portfolio', label: 'Portfolio' },
  { value: 'agency',    label: 'Agency' },
  { value: 'blog',      label: 'Blog / Content' },
  { value: 'ecommerce', label: 'Ecommerce' },
  { value: 'devtool',   label: 'Developer Tool' },
  { value: 'booking',   label: 'Booking / Rental Website' },
] as const;

const ENTITY_TYPES: { value: EntityType; label: string }[] = [
  { value: 'individual', label: 'Individual' },
  { value: 'company',    label: 'Company / LLC' },
  { value: 'nonprofit',  label: 'Non-profit' },
];

const PAYMENT_PROCESSORS: { value: PaymentProcessor; label: string }[] = [
  { value: 'none',   label: 'None' },
  { value: 'stripe', label: 'Stripe' },
  { value: 'paypal', label: 'PayPal' },
  { value: 'paddle', label: 'Paddle' },
  { value: 'other',  label: 'Other' },
];

const ANALYTICS_PROVIDERS: { value: AnalyticsProvider; label: string }[] = [
  { value: 'none',      label: 'None' },
  { value: 'google',    label: 'Google Analytics' },
  { value: 'plausible', label: 'Plausible' },
  { value: 'fathom',    label: 'Fathom' },
  { value: 'other',     label: 'Other' },
];

interface Props {
  fields: LegalFields;
  openSections: Record<number, boolean>;
  onToggleSection: (num: number) => void;
  onField: <K extends keyof LegalFields>(key: K, value: LegalFields[K]) => void;
  onPreset: (preset: string) => void;
  onReset: () => void;
}

function HintLine({ type, children }: { type: 'warn' | 'info'; children: React.ReactNode }) {
  return <p className={`lp-hint-line lp-hint-line--${type}`}>{children}</p>;
}

function FieldLabel({ htmlFor, label, hint, required }: { htmlFor: string; label: string; hint?: string; required?: boolean }) {
  return (
    <div className="lp-field-label-row">
      <label className={`lp-label${required ? ' lp-label--req' : ''}`} htmlFor={htmlFor}>{label}</label>
      {hint && <span className="lp-field-hint">{hint}</span>}
    </div>
  );
}

function SegControl<T extends string>({
  value,
  options,
  onChange,
}: {
  value: T;
  options: { value: T; label: string }[];
  onChange: (v: T) => void;
}) {
  return (
    <div className="lp-seg">
      {options.map(o => (
        <button
          key={o.value}
          type="button"
          className={`lp-seg__btn${value === o.value ? ' lp-seg__btn--active' : ''}`}
          onClick={() => onChange(o.value)}
          aria-pressed={value === o.value}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

function CheckToggle({
  id,
  label,
  checked,
  onChange,
}: {
  id: string;
  label: string;
  checked: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <label className="lp-check" htmlFor={id}>
      <input
        id={id}
        type="checkbox"
        className="lp-checkbox"
        checked={checked}
        onChange={e => onChange(e.target.checked)}
      />
      <span>{label}</span>
    </label>
  );
}

function CollapsibleSection({
  label,
  num,
  open,
  onToggle,
  children,
}: {
  label: string;
  num?: number;
  open: boolean;
  onToggle: () => void;
  children: React.ReactNode;
}) {
  return (
    <section className="lp-section lp-section--collapsible">
      <button
        type="button"
        className="lp-advanced-toggle"
        onClick={onToggle}
        aria-expanded={open}
      >
        <span className="lp-section-label" style={{ marginBottom: 0, display: 'flex', alignItems: 'center' }}>
          {num !== undefined && <span className="lp-section-num" aria-hidden="true">{num}</span>}
          {label}
        </span>
        <svg
          className={`lp-chevron${open ? ' lp-chevron--open' : ''}`}
          width="14"
          height="14"
          viewBox="0 0 24 24"
          fill="none"
          aria-hidden="true"
        >
          <path d="M6 9l6 6 6-6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>
      <div className={`lp-section-body-wrap${open ? ' lp-section-body-wrap--open' : ''}`} inert={!open}>
        <div className="lp-section-body">{children}</div>
      </div>
    </section>
  );
}

export function InputForm({ fields, openSections, onToggleSection, onField, onPreset, onReset }: Props) {
  const urlValid = !fields.websiteUrl || isAbsoluteUrl(fields.websiteUrl);
  const emailValid = !fields.contactEmail || isValidEmail(fields.contactEmail);

  return (
    <div className="lp-card lp-form">

      {/* ── Presets ──────────────────────────────────────────────────── */}
      <section className="lp-section">
        <div className="lp-preset-header">
          <p className="lp-preset-title">Quick start with a preset <span style={{ fontWeight: 'normal', opacity: 0.7 }}>(optional)</span></p>
        </div>
        <div className="lp-preset-grid">
          {PRESET_OPTIONS.map(p => (
            <button
              key={p.value}
              type="button"
              className={`lp-preset-btn${fields.projectType === p.value ? ' lp-preset-btn--active' : ''}`}
              onClick={() => onPreset(p.value)}
              aria-pressed={fields.projectType === p.value}
            >
              {p.label}
            </button>
          ))}
        </div>
        <p className="lp-preset-hint">Presets fill recommended options. You can adjust everything later.</p>
      </section>

      <div className="lp-divider" />

      {/* ── 1. Business & Website ────────────────────────────────────── */}
      <CollapsibleSection label="Business &amp; Website" num={1} open={openSections[1]} onToggle={() => onToggleSection(1)}>

        {/* Name + Entity type side by side */}
        <div className="lp-field-row">
          <div className="lp-field">
            <FieldLabel htmlFor="lp-business-name" label="Website / App Name" required />
            <input
              id="lp-business-name"
              type="text"
              className="lp-input"
              placeholder="Acme Corp"
              value={fields.businessName}
              onChange={e => onField('businessName', e.target.value)}
              maxLength={120}
            />
          </div>
          <div className="lp-field">
            <FieldLabel htmlFor="lp-website-url" label="Website URL" required />
            <input
              id="lp-website-url"
              type="url"
              className="lp-input"
              placeholder="https://acme.com"
              value={fields.websiteUrl}
              onChange={e => onField('websiteUrl', e.target.value)}
            />
            {fields.websiteUrl && !urlValid && (
              <HintLine type="warn">Use a full https:// URL</HintLine>
            )}
          </div>
        </div>

        <div className="lp-field">
          <p className="lp-label">Legal Entity Type</p>
          <SegControl
            value={fields.legalEntityType}
            options={ENTITY_TYPES}
            onChange={v => onField('legalEntityType', v)}
          />
        </div>

        <div className="lp-field">
          <FieldLabel htmlFor="lp-contact-email" label="Contact Email" required />
          <input
            id="lp-contact-email"
            type="email"
            className="lp-input"
            placeholder="hello@acme.com"
            value={fields.contactEmail}
            onChange={e => onField('contactEmail', e.target.value)}
          />
          {fields.contactEmail && !emailValid && (
            <HintLine type="warn">Enter a valid email address</HintLine>
          )}
        </div>

        <div className="lp-field">
          <FieldLabel htmlFor="lp-address" label="Business Address" hint="optional" />
          <textarea
            id="lp-address"
            className="lp-textarea"
            placeholder="123 Main St, City, Country"
            rows={2}
            value={fields.businessAddress}
            onChange={e => onField('businessAddress', e.target.value)}
          />
        </div>

        {/* Jurisdiction + Date side by side */}
        <div className="lp-field-row">
          <div className="lp-field">
            <FieldLabel htmlFor="lp-jurisdiction" label="Governing Jurisdiction" required />
            <CustomSelect
              id="lp-jurisdiction"
              value={fields.jurisdiction}
              options={JURISDICTIONS.filter(j => j.value).map(j => ({ value: j.value, label: j.label }))}
              onChange={v => onField('jurisdiction', v)}
              placeholder="Select your jurisdiction…"
            />
          </div>
          <div className="lp-field">
            <FieldLabel htmlFor="lp-effective-date" label="Effective Date" />
            <CustomDatePicker
              id="lp-effective-date"
              value={fields.effectiveDate}
              onChange={v => onField('effectiveDate', v)}
              required
            />
          </div>
        </div>

      </CollapsibleSection>

      <div className="lp-divider" />

      {/* ── 2. Data & Features ───────────────────────────────────────── */}
      <CollapsibleSection label="Data &amp; Features" num={2} open={openSections[2]} onToggle={() => onToggleSection(2)}>

        <div className="lp-field" id="lp-analytics-field" tabIndex={-1}>
          <p className="lp-label">Analytics</p>
          <SegControl
            value={fields.analytics}
            options={ANALYTICS_PROVIDERS}
            onChange={v => onField('analytics', v)}
          />
          {fields.analytics === 'google' && (
            <HintLine type="info">Google Analytics sets cookies — your Cookie Policy will include details</HintLine>
          )}
        </div>

        <div className="lp-field" id="lp-payment-field" tabIndex={-1}>
          <p className="lp-label">Payment processing</p>
          <SegControl
            value={fields.paymentProcessor}
            options={PAYMENT_PROCESSORS}
            onChange={v => onField('paymentProcessor', v)}
          />
        </div>

        <div className="lp-field">
          <p className="lp-label">Site features</p>
          <div className="lp-checks lp-checks--cols">
            <CheckToggle
              id="lp-collects-data"
              label="Collects personal data (name, email, etc.)"
              checked={fields.collectsPersonalData}
              onChange={v => onField('collectsPersonalData', v)}
            />
            <CheckToggle
              id="lp-user-accounts"
              label="User accounts / registration"
              checked={fields.hasUserAccounts}
              onChange={v => onField('hasUserAccounts', v)}
            />
            <CheckToggle
              id="lp-email-marketing"
              label="Email marketing / newsletter"
              checked={fields.emailMarketing}
              onChange={v => onField('emailMarketing', v)}
            />
            <CheckToggle
              id="lp-third-party-embeds"
              label="Third-party embeds (maps, video, social)"
              checked={fields.thirdPartyEmbeds}
              onChange={v => onField('thirdPartyEmbeds', v)}
            />
            <CheckToggle
              id="lp-ugc"
              label="User-generated content"
              checked={fields.userGeneratedContent}
              onChange={v => onField('userGeneratedContent', v)}
            />
            <CheckToggle
              id="lp-children"
              label="Targets children under 16"
              checked={fields.targetsChildren}
              onChange={v => onField('targetsChildren', v)}
            />
          </div>
        </div>

      </CollapsibleSection>

      <div className="lp-divider" />

      {/* ── 3. Compliance ────────────────────────────────────────────── */}
      <CollapsibleSection label="Compliance" num={3} open={openSections[3]} onToggle={() => onToggleSection(3)}>

        <div className="lp-field-row">
          <div className="lp-field">
            <div className="lp-checks">
              <CheckToggle
                id="lp-gdpr"
                label="GDPR (EU / UK users)"
                checked={fields.gdprEnabled}
                onChange={v => onField('gdprEnabled', v)}
              />
              <CheckToggle
                id="lp-ccpa"
                label="CCPA / CPRA (California)"
                checked={fields.ccpaEnabled}
                onChange={v => onField('ccpaEnabled', v)}
              />
            </div>
          </div>

          <div className="lp-field lp-field--end">
            <FieldLabel
              htmlFor="lp-retention"
              label="Data retention period"
            />
            <input
              id="lp-retention"
              type="text"
              className="lp-input lp-input--compact"
              placeholder="24 months"
              value={fields.dataRetentionPeriod}
              onChange={e => onField('dataRetentionPeriod', e.target.value)}
            />
          </div>
        </div>

      </CollapsibleSection>

      <div className="lp-divider" />

      {/* ── 4. Terms & Conditions ────────────────────────────────────── */}
      <CollapsibleSection label="Terms &amp; Conditions Options" num={4} open={openSections[4]} onToggle={() => onToggleSection(4)}>

        <div className="lp-field-row">
          <div className="lp-field">
            <div className="lp-checks">
              <CheckToggle
                id="lp-paid"
                label="Paid products / subscriptions"
                checked={fields.paidProduct}
                onChange={v => onField('paidProduct', v)}
              />
            </div>

            <FieldLabel
              htmlFor="lp-refund"
              label="Refund window (days)"
            />
            <input
              id="lp-refund"
              type="text"
              className="lp-input lp-input--compact"
              placeholder="14 days from purchase date"
              value={fields.refundWindow}
              onChange={e => onField('refundWindow', e.target.value)}
            />
          </div>

          <div className="lp-field">
            <div className="lp-checks">
              <CheckToggle
                id="lp-termination"
                label="Account termination clause"
                checked={fields.accountTermination}
                onChange={v => onField('accountTermination', v)}
              />
              <CheckToggle
                id="lp-aup"
                label="Acceptable use / prohibited conduct"
                checked={fields.acceptableUseClause}
                onChange={v => onField('acceptableUseClause', v)}
              />
            </div>
          </div>
        </div>

      </CollapsibleSection>

      <div className="lp-divider" />

      {/* ── 5. Disclaimer Type ───────────────────────────────────────── */}
      <CollapsibleSection label="Disclaimer Type" num={5} open={openSections[5]} onToggle={() => onToggleSection(5)}>
        <div className="lp-field">
          <div className="lp-checks lp-checks--cols">
            <CheckToggle
              id="lp-d-general"
              label="General information disclaimer"
              checked={fields.disclaimerGeneral}
              onChange={v => onField('disclaimerGeneral', v)}
            />
            <CheckToggle
              id="lp-d-external"
              label="External links"
              checked={fields.disclaimerExternalLinks}
              onChange={v => onField('disclaimerExternalLinks', v)}
            />
            <CheckToggle
              id="lp-d-professional"
              label="Professional advice disclaimer"
              checked={fields.disclaimerProfessional}
              onChange={v => onField('disclaimerProfessional', v)}
            />
            <CheckToggle
              id="lp-d-testimonials"
              label="Testimonials / results"
              checked={fields.disclaimerTestimonials}
              onChange={v => onField('disclaimerTestimonials', v)}
            />
            <CheckToggle
              id="lp-d-affiliate"
              label="Affiliate links"
              checked={fields.disclaimerAffiliate}
              onChange={v => onField('disclaimerAffiliate', v)}
            />
          </div>
        </div>
        <button type="button" className="lp-reset-btn" onClick={() => {
          onField('disclaimerGeneral', false);
          onField('disclaimerProfessional', false);
          onField('disclaimerAffiliate', false);
          onField('disclaimerExternalLinks', false);
          onField('disclaimerTestimonials', false);
        }} style={{ alignSelf: 'flex-start', padding: '2px 0' }}>
          <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
            <path d="M17.65 6.35C16.2 4.9 14.21 4 12 4c-4.42 0-7.99 3.58-7.99 8s3.57 8 7.99 8c3.73 0 6.84-2.55 7.73-6h-2.08c-.82 2.33-3.04 4-5.65 4-3.31 0-6-2.69-6-6s2.69-6 6-6c1.66 0 3.14.69 4.22 1.78L13 11h7V4l-2.35 2.35z" />
          </svg>
          Reset all
        </button>
      </CollapsibleSection>

      {/* ── Reset ────────────────────────────────────────────────────── */}
      <div className="lp-form-footer">
        <button type="button" className="lp-reset-btn" onClick={onReset}>
          Clear all fields
        </button>
      </div>

    </div>
  );
}
