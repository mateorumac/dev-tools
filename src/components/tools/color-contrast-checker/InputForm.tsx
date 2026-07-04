import { normalizeHex, type ContrastFields } from './logic';

interface Props {
  fields: ContrastFields;
  onField: <K extends keyof ContrastFields>(key: K, value: ContrastFields[K]) => void;
  onSwap: () => void;
  onReset: () => void;
}

function ColorField({
  id, label, value, onChange,
}: { id: string; label: string; value: string; onChange: (v: string) => void }) {
  const normalized = normalizeHex(value);
  const invalid = value.trim() !== '' && normalized === null;
  return (
    <div className="ccc-field">
      <label className="ccc-label" htmlFor={id}>{label}</label>
      <div className="ccc-color-row">
        <input
          type="color"
          className="ccc-swatch"
          aria-label={`${label} color picker`}
          value={normalized ?? '#000000'}
          onChange={e => onChange(e.target.value.toUpperCase())}
        />
        <input
          id={id}
          type="text"
          className={`ccc-input${invalid ? ' ccc-input--invalid' : ''}`}
          placeholder="#000000"
          spellCheck={false}
          value={value}
          onChange={e => onChange(e.target.value)}
          aria-invalid={invalid}
        />
      </div>
      {invalid && <p className="ccc-hint ccc-hint--warn">Enter a 3- or 6-digit hex color.</p>}
    </div>
  );
}

export function InputForm({ fields, onField, onSwap, onReset }: Props) {
  return (
    <div className="ccc-card ccc-form">
      <div className="ccc-form__body">
        <ColorField id="ccc-fg" label="Foreground (text)" value={fields.foreground} onChange={v => onField('foreground', v)} />

        <div className="ccc-swap-row">
          <button type="button" className="ccc-swap-btn" onClick={onSwap}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path d="M7 4v13M7 4 4 7M7 4l3 3M17 20V7M17 20l3-3M17 20l-3-3" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
            Swap colors
          </button>
        </div>

        <ColorField id="ccc-bg" label="Background" value={fields.background} onChange={v => onField('background', v)} />
      </div>

      <div className="ccc-form-footer">
        <button type="button" className="ccc-reset-btn" onClick={onReset}>Clear all fields</button>
      </div>
    </div>
  );
}
