import type { ComplianceReport } from './logic';

interface StickyBarProps {
  report: ComplianceReport;
  copiedSection: string | null;
  js: string;
  onCopy: (section: string, text: string) => void;
}

export function StickyBar({ report, copiedSection, js, onCopy }: StickyBarProps) {
  const pct = Math.round((report.score / report.total) * 100);
  const copied = copiedSection === 'sticky-js';

  return (
    <div className="ccb-sticky-bar">
      <div className="ccb-sticky-bar__score">
        <span className="ccb-sticky-bar__label">Compliance</span>
        <span className="ccb-sticky-bar__value">{pct}%</span>
      </div>
      <div className="ccb-sticky-bar__actions">
        <button
          type="button"
          className={`ccb-sticky-bar__btn${copied ? ' ccb-sticky-bar__btn--copied' : ''}`}
          onClick={() => void onCopy('sticky-js', js)}
        >
          {copied ? 'Copied!' : 'Copy script'}
        </button>
      </div>
    </div>
  );
}
