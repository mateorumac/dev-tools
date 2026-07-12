// controls.tsx — local form primitives for the Cookie Consent Builder.
// Same visual language as the other tools' fields, ccb-* classes only.
import { useState, useCallback, type ReactNode } from 'react';
import { normalizeHex, type SectionId } from './logic';
import { copyText } from '@/lib/clipboard';
import { CustomSelect, type CustomSelectOption } from '@/components/ui/react/CustomSelect';

/* ── Collapsible section card ────────────────────────────────────── */

interface FormSectionProps {
  id: SectionId;
  title: string;
  subtitle: string;
  open: boolean;
  onToggle: (id: SectionId) => void;
  children: ReactNode;
}

export function FormSection({ id, title, subtitle, open, onToggle, children }: FormSectionProps) {
  return (
    <section className={`ccb-card ccb-section${open ? ' ccb-section--open' : ''}`} id={`ccb-section-${id}`}>
      <button
        type="button"
        className="ccb-section__toggle"
        aria-expanded={open}
        aria-controls={`ccb-section-body-${id}`}
        onClick={() => onToggle(id)}
      >
        <span className="ccb-section__heading">
          <span className="ccb-section__title">{title}</span>
          <span className="ccb-section__subtitle">{subtitle}</span>
        </span>
        <svg className="ccb-section__chevron" width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path d="M6 9l6 6 6-6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
        </svg>
      </button>
      <div
        className={`ccb-section__body-wrap${open ? ' ccb-section__body-wrap--open' : ''}`}
        inert={!open}
      >
        <div className="ccb-section__body" id={`ccb-section-body-${id}`}>
          {children}
        </div>
      </div>
    </section>
  );
}

/* ── Text input ──────────────────────────────────────────────────── */

interface TextFieldProps {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  hint?: string;
  error?: string;
}

export function TextField({ id, label, value, onChange, placeholder, hint, error }: TextFieldProps) {
  return (
    <div className="ccb-field">
      <label className="ccb-field__label" htmlFor={id}>{label}</label>
      <input
        type="text"
        id={id}
        className="ccb-input"
        value={value}
        placeholder={placeholder}
        onChange={e => onChange(e.target.value)}
        aria-invalid={error ? true : undefined}
      />
      {error ? <p className="ccb-field__error" role="alert">{error}</p>
        : hint ? <p className="ccb-field__hint">{hint}</p> : null}
    </div>
  );
}

/* ── Textarea ────────────────────────────────────────────────────── */

interface TextareaFieldProps {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  hint?: string;
  rows?: number;
}

export function TextareaField({ id, label, value, onChange, placeholder, hint, rows = 3 }: TextareaFieldProps) {
  return (
    <div className="ccb-field">
      <label className="ccb-field__label" htmlFor={id}>{label}</label>
      <textarea
        id={id}
        className="ccb-textarea"
        value={value}
        placeholder={placeholder}
        rows={rows}
        onChange={e => onChange(e.target.value)}
      />
      {hint && <p className="ccb-field__hint">{hint}</p>}
    </div>
  );
}

/* ── Color field (swatch + hex + copy) ───────────────────────────── */

interface ColorFieldProps {
  id: string;
  label: string;
  value: string;
  fallback: string;
  onChange: (value: string) => void;
  hint?: string;
}

export function ColorField({ id, label, value, fallback, onChange, hint }: ColorFieldProps) {
  const [copied, setCopied] = useState(false);
  const normalized = normalizeHex(value, fallback);

  const handleCopy = useCallback(async () => {
    const success = await copyText(normalized);
    if (success) {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  }, [normalized]);

  return (
    <div className="ccb-field">
      <label className="ccb-field__label" htmlFor={id}>{label}</label>
      <div className="ccb-color-control">
        <label className="ccb-color-control__swatch-wrap">
          <input
            type="color"
            className="ccb-swatch"
            aria-label={`${label} color picker`}
            value={normalized}
            onChange={e => onChange(e.target.value)}
          />
        </label>
        <div className="ccb-color-control__divider" aria-hidden="true" />
        <input
          id={id}
          type="text"
          className="ccb-color-control__input"
          placeholder="#000000"
          spellCheck={false}
          value={value}
          onChange={e => onChange(e.target.value)}
          onBlur={e => onChange(normalizeHex(e.target.value, fallback))}
        />
        <button
          type="button"
          className={`ccb-color-control__copy${copied ? ' ccb-color-control__copy--copied' : ''}`}
          onClick={() => void handleCopy()}
          aria-label={`Copy ${label} hex value`}
          title="Copy hex value"
        >
          {copied ? (
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path d="M20 6 9 17l-5-5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          ) : (
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <rect x="9" y="9" width="12" height="12" rx="2" stroke="currentColor" strokeWidth="1.75"/>
              <path d="M5 15H4a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v1" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round"/>
            </svg>
          )}
        </button>
      </div>
      {hint && <p className="ccb-field__hint">{hint}</p>}
    </div>
  );
}

/* ── Segmented control (real radios, arrow-key nav for free) ─────── */

interface SegmentedControlProps<T extends string> {
  name: string;
  label: string;
  options: { value: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
  hint?: string;
}

export function SegmentedControl<T extends string>({
  name, label, options, value, onChange, hint,
}: SegmentedControlProps<T>) {
  return (
    <div className="ccb-field">
      <span className="ccb-field__label" id={`${name}-label`}>{label}</span>
      <div className="ccb-seg" role="radiogroup" aria-labelledby={`${name}-label`}>
        {options.map(opt => (
          <label
            key={opt.value}
            className={`ccb-seg__opt${opt.value === value ? ' ccb-seg__opt--active' : ''}`}
          >
            <input
              type="radio"
              className="ccb-seg__input"
              name={name}
              value={opt.value}
              checked={opt.value === value}
              onChange={() => onChange(opt.value)}
            />
            {opt.label}
          </label>
        ))}
      </div>
      {hint && <p className="ccb-field__hint">{hint}</p>}
    </div>
  );
}

/* ── Toggle row (switch) ─────────────────────────────────────────── */

interface ToggleRowProps {
  id: string;
  label: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
  hint?: string;
  disabled?: boolean;
}

export function ToggleRow({ id, label, checked, onChange, hint, disabled }: ToggleRowProps) {
  return (
    <div className="ccb-toggle-row">
      <div className="ccb-toggle-row__text">
        <label className="ccb-toggle-row__label" htmlFor={id}>{label}</label>
        {hint && <p className="ccb-toggle-row__hint">{hint}</p>}
      </div>
      <span className="ccb-switch">
        <input
          type="checkbox"
          id={id}
          role="switch"
          checked={checked}
          disabled={disabled}
          onChange={e => onChange(e.target.checked)}
        />
        <span className="ccb-switch__track" aria-hidden="true" />
      </span>
    </div>
  );
}

/* ── Slider ──────────────────────────────────────────────────────── */

interface SliderFieldProps {
  id: string;
  label: string;
  min: number;
  max: number;
  step?: number;
  value: number;
  onChange: (value: number) => void;
  unit?: string;
  hint?: string;
}

export function SliderField({ id, label, min, max, step = 1, value, onChange, unit = '', hint }: SliderFieldProps) {
  const rangeVal = `${((value - min) / (max - min)) * 100}%`;
  return (
    <div className="ccb-field">
      <label className="ccb-field__label" htmlFor={id}>
        {label} <span className="ccb-field__value">{value}{unit}</span>
      </label>
      <input
        type="range"
        id={id}
        className="ccb-range"
        min={min}
        max={max}
        step={step}
        value={value}
        style={{ ['--range-val']: rangeVal } as React.CSSProperties}
        onChange={e => onChange(Number(e.target.value))}
      />
      {hint && <p className="ccb-field__hint">{hint}</p>}
    </div>
  );
}

/* ── Number input ────────────────────────────────────────────────── */

interface NumberFieldProps {
  id: string;
  label: string;
  value: number;
  min: number;
  max: number;
  onChange: (value: number) => void;
  /** Called on blur to clamp/normalize the committed value. */
  normalize?: (value: number) => number;
  hint?: string;
}

export function NumberField({ id, label, value, min, max, onChange, normalize, hint }: NumberFieldProps) {
  return (
    <div className="ccb-field">
      <label className="ccb-field__label" htmlFor={id}>{label}</label>
      <input
        type="number"
        id={id}
        className="ccb-input"
        value={Number.isNaN(value) ? '' : value}
        min={min}
        max={max}
        onChange={e => onChange(e.target.valueAsNumber)}
        onBlur={e => { if (normalize) onChange(normalize(e.target.valueAsNumber)); }}
      />
      {hint && <p className="ccb-field__hint">{hint}</p>}
    </div>
  );
}

/* ── Select (wraps the shared CustomSelect) ──────────────────────── */

interface SelectFieldProps {
  id: string;
  label: string;
  value: string;
  options: CustomSelectOption[];
  onChange: (value: string) => void;
  hint?: string;
}

export function SelectField({ id, label, value, options, onChange, hint }: SelectFieldProps) {
  return (
    <div className="ccb-field">
      <label className="ccb-field__label" htmlFor={id}>{label}</label>
      <CustomSelect id={id} value={value} options={options} onChange={onChange} />
      {hint && <p className="ccb-field__hint">{hint}</p>}
    </div>
  );
}
