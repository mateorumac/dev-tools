import { qualityLabel, type QualityScore } from './logic';

interface Props {
  score: QualityScore;
  onCheckClick: (fieldId: string, sectionNum?: number) => void;
}

function CheckIcon() {
  return (
    <svg width="8" height="8" viewBox="0 0 15 15" fill="none">
      <path d="M2.5 7.5l3.5 3.5 6.5-6.5" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function QualityCard({ score, onCheckClick }: Props) {
  const { percentage } = score;
  const scoreClass = percentage === 100 ? 'good' : percentage >= 50 ? 'warn' : 'low';
  const hasIssues = score.checks.some(check => check.status !== 'pass');

  const radius = 53;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference * (1 - percentage / 100);
  const trackColor = '#E5E7EB';
  const fillColor = scoreClass === 'good' ? '#10B981' : scoreClass === 'warn' ? '#F59E0B' : '#EF4444';

  return (
    <div className="cpg-card cpg-health">

      <div className="cpg-card__head">
        <div className="cpg-health__title">
          <span>Prompt quality</span>
        </div>
      </div>

      <div className="cpg-health__body">
        <div
          className="cpg-health__ring"
          role="progressbar"
          aria-valuenow={percentage}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label={`${percentage}% — ${qualityLabel(percentage)}`}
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
          <div className="cpg-health__ring-label" aria-hidden="true">
            <span className="cpg-health__pct">{percentage}%</span>
            <span className={`cpg-health__status cpg-health__status--${scoreClass}`}>
              {qualityLabel(percentage)}
            </span>
          </div>
        </div>

        <ul className="cpg-checklist" aria-label="Prompt quality checks">
          {score.checks.map(check => {
            const actionableFieldId = check.status !== 'pass' ? check.fieldId : undefined;
            return (
              <li key={check.id} className={`cpg-checklist__item cpg-checklist__item--${check.status}`}>
                {actionableFieldId ? (
                  <button
                    type="button"
                    className="cpg-checklist__btn"
                    onClick={() => onCheckClick(actionableFieldId, check.sectionNum)}
                    title={check.hint || `Fix: ${check.label}`}
                  >
                    <span className="cpg-checklist__icon" aria-hidden="true"><CheckIcon /></span>
                    <span className="cpg-checklist__label">{check.label}</span>
                  </button>
                ) : (
                  <>
                    <span className="cpg-checklist__icon" aria-hidden="true"><CheckIcon /></span>
                    <span className="cpg-checklist__label">{check.label}</span>
                  </>
                )}
              </li>
            );
          })}
        </ul>
      </div>

      {hasIssues && (
        <p className="cpg-health__footer">Fill the missing items to sharpen your prompt.</p>
      )}
    </div>
  );
}
