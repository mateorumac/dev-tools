import type { SeoScore } from './logic';

interface Props {
  score: SeoScore;
  copiedSection: string | null;
  allOutput: string;
  onCopy: (section: string, text: string) => void;
}

export function StickyBar({ score, copiedSection, allOutput, onCopy }: Props) {
  const copied = copiedSection === 'sticky-all';
  const pct = Math.round((score.score / score.total) * 100);
  const scoreClass = pct === 100 ? 'good' : pct >= 50 ? 'warn' : 'low';

  return (
    <div className="sp-sticky-bar" role="region" aria-label="Mobile actions">
      <div className="sp-sticky-bar__score" aria-label={`SEO score: ${score.score} of ${score.total} checks passed`}>
        <span className={`sp-score-chip sp-score-chip--${scoreClass}`}>
          {score.score}/{score.total}
        </span>
        <span className="sp-sticky-bar__label">SEO checks</span>
      </div>
      <button
        type="button"
        className={`sp-sticky-bar__copy${copied ? ' sp-sticky-bar__copy--copied' : ''}`}
        onClick={() => onCopy('sticky-all', allOutput)}
        aria-label={copied ? 'Copied!' : 'Copy all tags'}
      >
        {copied ? (
          <>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path d="M20 6L9 17l-5-5" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
            Copied!
          </>
        ) : (
          <>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <rect x="9" y="9" width="13" height="13" rx="2" stroke="currentColor" strokeWidth="1.75"/>
              <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" stroke="currentColor" strokeWidth="1.75"/>
            </svg>
            Copy all tags
          </>
        )}
      </button>
    </div>
  );
}
