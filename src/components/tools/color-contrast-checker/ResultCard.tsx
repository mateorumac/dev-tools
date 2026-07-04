import { formatRatio, type ContrastResult } from './logic';

interface Props {
  result: ContrastResult;
  copiedSection: string | null;
  onCopy: () => void;
}

const SUMMARY_LABEL: Record<'pass' | 'warn' | 'fail', string> = {
  pass: 'Excellent',
  warn: 'Large text only',
  fail: 'Poor contrast',
};

function StatusIcon({ status }: { status: 'pass' | 'fail' }) {
  return status === 'pass' ? (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M20 6 9 17l-5-5" stroke="currentColor" strokeWidth="2.25" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  ) : (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M18 6 6 18M6 6l12 12" stroke="currentColor" strokeWidth="2.25" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  );
}

export function ResultCard({ result, copiedSection, onCopy }: Props) {
  const copied = copiedSection === 'result';

  if (result.ratio === null) {
    return (
      <div className="ccc-card ccc-result">
        <div className="ccc-result__empty">
          <p>Enter a valid foreground and background color to see the contrast ratio.</p>
        </div>
      </div>
    );
  }

  const summary = result.summary === 'none' ? 'fail' : result.summary;

  return (
    <div className="ccc-card ccc-result">
      <div className="ccc-result__head">
        <div className="ccc-result__head-top">
          <span className="ccc-result__label">Contrast ratio</span>
          <span className={`ccc-result__badge ccc-result__badge--${summary}`}>{SUMMARY_LABEL[summary]}</span>
        </div>
        <div className={`ccc-result__ratio ccc-result__ratio--${summary}`}>
          <span className="ccc-result__ratio-num">{formatRatio(result.ratio)}</span>
          <span className="ccc-result__ratio-unit">: 1</span>
        </div>
      </div>

      <ul className="ccc-checklist" aria-label="WCAG contrast checks">
        {result.checks.map(check => (
          <li key={check.id} className={`ccc-checklist__item ccc-checklist__item--${check.status}`}>
            <span className="ccc-checklist__left">
              <span className={`ccc-check-icon ccc-check-icon--${check.status}`} aria-hidden="true">
                <StatusIcon status={check.status} />
              </span>
              <span className="ccc-checklist__label">
                {check.label} <span className="ccc-checklist__threshold">(&ge; {check.threshold}:1)</span>
              </span>
            </span>
            <span className={`ccc-pill ccc-pill--${check.status}`}>
              {check.status === 'pass' ? 'Pass' : 'Fail'}
            </span>
          </li>
        ))}
      </ul>

      <div className="ccc-result__foot">
        <button
          type="button"
          className={`ccc-copy-btn${copied ? ' ccc-copy-btn--copied' : ''}`}
          onClick={onCopy}
        >
          {copied ? 'Copied!' : 'Copy result'}
        </button>
      </div>
      <span className="visually-hidden" aria-live="polite">
        {copied ? 'Result copied to clipboard' : `Contrast ratio ${formatRatio(result.ratio)} to 1`}
      </span>
    </div>
  );
}
