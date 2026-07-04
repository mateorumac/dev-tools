import { completenessLabel, type CompletenessScore } from './logic';

interface Props {
  score: CompletenessScore;
  onCheckClick: (fieldId: string, sectionNum?: number) => void;
}

function CheckIcon() {
  return (
    <svg width="8" height="8" viewBox="0 0 15 15" fill="none">
      <path d="M2.5 7.5l3.5 3.5 6.5-6.5" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function CompletenessCard({ score, onCheckClick }: Props) {
  const { percentage } = score;
  const scoreClass = percentage === 100 ? 'good' : percentage >= 60 ? 'warn' : 'low';
  const hasIssues = score.checks.some(check => check.status !== 'pass');

  // SVG circular progress
  const radius = 53;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference * (1 - percentage / 100);
  const trackColor = '#E5E7EB';
  const fillColor = scoreClass === 'good' ? '#10B981' : scoreClass === 'warn' ? '#F59E0B' : '#EF4444';

  return (
    <div className="lp-card lp-health">

      {/* ── Header ──────────────────────────────────────────────────── */}
      <div className="lp-card__head">
        <div className="lp-health__title">
          <span>Completeness</span>
        </div>
      </div>

      {/* ── Ring + checklist ──────────────────────────────────────────── */}
      <div className="lp-health__body">

        {/* Circular progress ring */}
        <div
          className="lp-health__ring"
          role="progressbar"
          aria-valuenow={percentage}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label={`${percentage}% complete — ${completenessLabel(percentage)}`}
        >
          <svg viewBox="0 0 132 132" fill="none">
            <circle cx="66" cy="66" r={radius} stroke={trackColor} strokeWidth="10" />
            <circle
              cx="66"
              cy="66"
              r={radius}
              stroke={fillColor}
              strokeWidth="10"
              strokeDasharray={circumference}
              strokeDashoffset={offset}
              strokeLinecap="round"
              transform="rotate(-90 66 66)"
              style={{ transition: 'stroke-dashoffset 0.4s ease' }}
            />
          </svg>
          <div className="lp-health__ring-label" aria-hidden="true">
            <span className="lp-health__pct">{percentage}%</span>
            <span className={`lp-health__status lp-health__status--${scoreClass}`}>
              {completenessLabel(percentage)}
            </span>
          </div>
        </div>

        {/* Checklist */}
        <ul className="lp-checklist" aria-label="Completeness checks">
          {score.checks.map(check => {
            const actionableFieldId = check.status !== 'pass' ? check.fieldId : undefined;
            return (
              <li key={check.id} className={`lp-checklist__item lp-checklist__item--${check.status}`}>
                {actionableFieldId ? (
                  <button
                    type="button"
                    className="lp-checklist__btn"
                    onClick={() => onCheckClick(actionableFieldId, check.sectionNum)}
                    title={check.hint || `Fix: ${check.label}`}
                  >
                    <span className="lp-checklist__icon" aria-hidden="true">
                      <CheckIcon />
                    </span>
                    <span className="lp-checklist__label">{check.label}</span>
                  </button>
                ) : (
                  <>
                    <span className="lp-checklist__icon" aria-hidden="true">
                      <CheckIcon />
                    </span>
                    <span className="lp-checklist__label">{check.label}</span>
                  </>
                )}
              </li>
            );
          })}
        </ul>

      </div>

      {hasIssues && (
        <p className="lp-health__footer">Review the missing items to improve your document quality.</p>
      )}
    </div>
  );
}
