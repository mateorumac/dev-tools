import { normalizeHex, type ContrastFields } from './logic';

interface Props {
  fields: ContrastFields;
}

export function PreviewCard({ fields }: Props) {
  const fg = normalizeHex(fields.foreground);
  const bg = normalizeHex(fields.background);
  const valid = fg !== null && bg !== null;
  const text = fields.sampleText || 'The quick brown fox jumps over the lazy dog';

  return (
    <div className="ccc-card ccc-preview">
      <div className="ccc-card__head">
        <div className="ccc-preview__head-title">Live preview</div>
      </div>

      <div className="ccc-preview__wrap">
        {valid ? (
          <div className="ccc-preview__stage" style={{ backgroundColor: bg, color: fg }}>
            <h3 className="ccc-preview__heading">{text}</h3>
            <p className="ccc-preview__body">
              This is how your foreground and background colors look for body text.
            </p>
            <a href="#" className="ccc-preview__link" onClick={e => e.preventDefault()}>
              This is a link
            </a>

            <input
              type="text"
              className="ccc-preview__input"
              placeholder="Input field example"
              readOnly
              style={{ borderColor: `color-mix(in srgb, ${fg} 35%, ${bg})`, color: fg }}
            />

            <div className="ccc-preview__btn-row">
              <button
                type="button"
                className="ccc-preview__btn ccc-preview__btn--primary"
                style={{ backgroundColor: fg, color: bg }}
              >
                Primary button
              </button>
              <button
                type="button"
                className="ccc-preview__btn ccc-preview__btn--secondary"
                style={{ borderColor: fg, color: fg }}
              >
                Secondary button
              </button>
            </div>

            <p className="ccc-preview__meta">
              <span>Small text example</span>
              <span className="ccc-preview__meta-dot" aria-hidden="true">&bull;</span>
              <span className="ccc-preview__meta-item--muted">Secondary text</span>
            </p>
          </div>
        ) : (
          <div className="ccc-preview__empty">
            <p>Enter valid colors to preview them.</p>
          </div>
        )}
      </div>
    </div>
  );
}
