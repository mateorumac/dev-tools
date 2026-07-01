import type { CompletenessScore } from './logic';
import type { GeneratedDoc } from './templates/index';

interface Props {
  score: CompletenessScore;
  activeDocData: GeneratedDoc;
  copiedSection: string | null;
  onCopy: (section: string, text: string) => void;
  onDownloadMd: () => void;
}

export function StickyBar({ score, activeDocData, copiedSection, onCopy, onDownloadMd }: Props) {
  const copied = copiedSection === 'sticky-md';
  const { percentage } = score;
  const scoreClass = percentage === 100 ? 'good' : percentage >= 60 ? 'warn' : 'low';

  return (
    <div className="lp-sticky-bar" role="region" aria-label="Mobile actions">
      <div className="lp-sticky-bar__score" aria-label={`${score.score} of ${score.total} checks passed`}>
        <span className={`lp-score-chip lp-score-chip--${scoreClass}`}>
          {score.score}/{score.total}
        </span>
        <span className="lp-sticky-bar__label">complete</span>
      </div>

      <div className="lp-sticky-bar__actions">
        <button
          type="button"
          className={`lp-sticky-bar__copy${copied ? ' lp-sticky-bar__copy--copied' : ''}`}
          onClick={() => onCopy('sticky-md', activeDocData.markdown)}
          aria-label={copied ? 'Copied!' : 'Copy Markdown'}
        >
          {copied ? (
            <>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path d="M20 6L9 17l-5-5" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              Copied!
            </>
          ) : (
            <>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <rect x="9" y="9" width="13" height="13" rx="2" stroke="currentColor" strokeWidth="1.75" />
                <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" stroke="currentColor" strokeWidth="1.75" />
              </svg>
              Copy .md
            </>
          )}
        </button>

        <button
          type="button"
          className="lp-sticky-bar__download"
          onClick={onDownloadMd}
          aria-label="Download as Markdown file"
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
            <polyline points="7 10 12 15 17 10" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
            <line x1="12" y1="15" x2="12" y2="3" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" />
          </svg>
          .md
        </button>
      </div>
    </div>
  );
}
