import { normalizeHex, type ContrastFields } from './logic';

interface Props {
  fields: ContrastFields;
}

const SAMPLE_TEXT = 'The quick brown fox jumps over the lazy dog';

export function PreviewCard({ fields }: Props) {
  const fg = normalizeHex(fields.foreground);
  const bg = normalizeHex(fields.background);
  const valid = fg !== null && bg !== null;

  return (
    <div className="ccc-card ccc-preview">
      <div className="ccc-card__head">
        <div className="ccc-preview__head-title">Live preview</div>
      </div>
      {valid ? (
        <div className="ccc-preview__stage" style={{ backgroundColor: bg, color: fg }}>
          <p className="ccc-preview__large">{SAMPLE_TEXT}</p>
          <p className="ccc-preview__normal">{SAMPLE_TEXT}</p>
          <button type="button" className="ccc-preview__btn" style={{ borderColor: fg, color: fg }}>
            Sample button
          </button>
        </div>
      ) : (
        <div className="ccc-preview__empty">
          <p>Enter valid colors to preview them.</p>
        </div>
      )}
    </div>
  );
}
