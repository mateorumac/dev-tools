import { normalizeHex } from './logic';

interface ColorFieldProps {
  id: string;
  label: string;
  value: string;
  fallback: string;
  onChange: (v: string) => void;
}

export function ColorField({ id, label, value, fallback, onChange }: ColorFieldProps) {
  return (
    <div className="og-field">
      <label className="og-field__label" htmlFor={id}>{label}</label>
      <div className="og-color-control">
        <label className="og-color-control__swatch-wrap">
          <input
            type="color"
            className="og-swatch"
            value={normalizeHex(value, fallback)}
            onChange={e => onChange(e.target.value)}
            aria-label={`${label} color picker`}
          />
        </label>

        <div className="og-color-control__divider" aria-hidden="true" />

        <input
          id={id}
          type="text"
          className="og-color-control__input"
          value={value}
          onChange={e => onChange(e.target.value)}
          onBlur={e => onChange(normalizeHex(e.target.value, fallback))}
          aria-label={`${label} hex value`}
          spellCheck={false}
        />
      </div>
    </div>
  );
}
