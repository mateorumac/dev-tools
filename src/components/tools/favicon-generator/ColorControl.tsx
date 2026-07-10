import { useState, useCallback } from 'react';
import { normalizeHex } from './logic';
import { copyText } from '@/lib/clipboard';

interface ColorControlProps {
  id: string;
  label: string;
  value: string;
  fallback: string;
  hint?: string;
  onChange: (value: string) => void;
}

function CopyIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <rect x="9" y="9" width="12" height="12" rx="2" stroke="currentColor" strokeWidth="1.75"/>
      <path d="M5 15H4a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v1" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round"/>
    </svg>
  );
}

function CheckIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M20 6 9 17l-5-5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  );
}

// Cohesive swatch + hex input + copy button, styled after color-contrast-checker's ColorField.
export function ColorControl({ id, label, value, fallback, hint, onChange }: ColorControlProps) {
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
    <div className="fg-field">
      <label className="fg-field__label" htmlFor={id}>{label}</label>

      <div className="fg-color-control">
        <label className="fg-color-control__swatch-wrap">
          <input
            type="color"
            className="fg-swatch"
            aria-label={`${label} color picker`}
            value={normalized}
            onChange={e => onChange(e.target.value)}
          />
        </label>

        <div className="fg-color-control__divider" aria-hidden="true" />

        <input
          id={id}
          type="text"
          className="fg-color-control__input"
          placeholder="#000000"
          spellCheck={false}
          value={value}
          onChange={e => onChange(e.target.value)}
          onBlur={e => onChange(normalizeHex(e.target.value, fallback))}
        />

        <button
          type="button"
          className={`fg-color-control__copy${copied ? ' fg-color-control__copy--copied' : ''}`}
          onClick={() => void handleCopy()}
          aria-label={`Copy ${label} hex value`}
          title="Copy hex value"
        >
          {copied ? <CheckIcon /> : <CopyIcon />}
        </button>
      </div>

      {hint && <p className="fg-field__hint">{hint}</p>}
    </div>
  );
}
