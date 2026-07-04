import { normalizeHex, type ContrastFields } from './logic';

interface Props {
  fields: ContrastFields;
  copiedSection: string | null;
  onField: <K extends keyof ContrastFields>(key: K, value: ContrastFields[K]) => void;
  onSwap: () => void;
  onReset: () => void;
  onCopy: (section: string, text: string) => void;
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

function ColorField({
  id, label, value, copied, onChange, onCopy,
}: {
  id: string;
  label: string;
  value: string;
  copied: boolean;
  onChange: (v: string) => void;
  onCopy: () => void;
}) {
  const normalized = normalizeHex(value);
  const invalid = value.trim() !== '' && normalized === null;

  return (
    <div className="ccc-field">
      <label className="ccc-label" htmlFor={id}>{label}</label>

      <div className={`ccc-color-control${invalid ? ' ccc-color-control--invalid' : ''}`}>
        <label className="ccc-color-control__swatch-wrap" aria-hidden="false">
          <input
            type="color"
            className="ccc-swatch"
            aria-label={`${label} color picker`}
            value={normalized ?? '#000000'}
            onChange={e => onChange(e.target.value.toUpperCase())}
          />
        </label>

        <div className="ccc-color-control__divider" aria-hidden="true" />

        <input
          id={id}
          type="text"
          className="ccc-color-control__input"
          placeholder="#000000"
          spellCheck={false}
          value={value}
          onChange={e => onChange(e.target.value)}
          aria-invalid={invalid}
        />

        <button
          type="button"
          className={`ccc-color-control__copy${copied ? ' ccc-color-control__copy--copied' : ''}`}
          onClick={onCopy}
          disabled={!normalized}
          aria-label={`Copy ${label} hex value`}
          title="Copy hex value"
        >
          {copied ? <CheckIcon /> : <CopyIcon />}
        </button>
      </div>

      {invalid ? (
        <p className="ccc-hint ccc-hint--warn">Enter a 3- or 6-digit hex color.</p>
      ) : (
        <p className="ccc-hint">Pick a color or enter any hex value <span className="ccc-hint__subtle">— supports #RGB, #RRGGBB</span></p>
      )}
    </div>
  );
}

export function InputForm({ fields, copiedSection, onField, onSwap, onReset, onCopy }: Props) {
  return (
    <div className="ccc-card ccc-form">
      <div className="ccc-form__body">
        <ColorField
          id="ccc-fg"
          label="Foreground (text color)"
          value={fields.foreground}
          copied={copiedSection === 'fg-hex'}
          onChange={v => onField('foreground', v)}
          onCopy={() => onCopy('fg-hex', normalizeHex(fields.foreground) ?? fields.foreground)}
        />

        <div className="ccc-swap-row">
          <span className="ccc-swap-row__line" aria-hidden="true" />
          <button type="button" className="ccc-swap-btn" onClick={onSwap}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path d="M7 4v13M7 4 4 7M7 4l3 3M17 20V7M17 20l3-3M17 20l-3-3" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
            Swap colors
          </button>
          <span className="ccc-swap-row__line" aria-hidden="true" />
        </div>

        <ColorField
          id="ccc-bg"
          label="Background color"
          value={fields.background}
          copied={copiedSection === 'bg-hex'}
          onChange={v => onField('background', v)}
          onCopy={() => onCopy('bg-hex', normalizeHex(fields.background) ?? fields.background)}
        />

        <div className="ccc-field">
          <label className="ccc-label" htmlFor="ccc-sample">Preview text</label>
          <input
            id="ccc-sample"
            type="text"
            className="ccc-input"
            value={fields.sampleText}
            onChange={e => onField('sampleText', e.target.value)}
            maxLength={120}
          />
          <p className="ccc-hint">This text is used in the live preview.</p>
        </div>
      </div>

      <div className="ccc-form-footer">
        <button type="button" className="ccc-reset-btn" onClick={onReset}>Clear all fields</button>
      </div>
    </div>
  );
}
