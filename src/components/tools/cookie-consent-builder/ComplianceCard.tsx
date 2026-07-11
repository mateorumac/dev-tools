import type { ComplianceReport, SectionId } from './logic';
import { complianceLabel } from './logic';

interface ComplianceCardProps {
  report: ComplianceReport;
  onFocusCheck: (sectionId: SectionId | undefined, fieldId: string | undefined) => void;
}

export function ComplianceCard({ report, onFocusCheck }: ComplianceCardProps) {
  const pct = Math.round((report.score / report.total) * 100);
  const scoreClass = pct === 100 ? 'good' : pct >= 60 ? 'warn' : 'low';

  const ringRadius = 53;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const ringOffset = ringCircumference * (1 - pct / 100);
  const ringFillColorVar = scoreClass === 'good' ? 'var(--color-success)' : scoreClass === 'warn' ? 'var(--color-warning)' : 'var(--color-danger)';

  const hasIssues = report.checks.some(check => check.status !== 'pass');

  return (
    <div className="ccb-card ccb-health">
      <div className="ccb-card__head">
        <span className="ccb-health__title">Compliance check</span>
      </div>

      <div className="ccb-health__body">
        <div
          className="ccb-health__ring"
          role="progressbar"
          aria-valuenow={pct}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label={`${pct}% — ${complianceLabel(pct)}`}
        >
          <svg viewBox="0 0 132 132" fill="none">
            <circle cx="66" cy="66" r={ringRadius} style={{ stroke: 'var(--color-border)' }} strokeWidth="10" />
            <circle
              cx="66" cy="66" r={ringRadius}
              style={{ stroke: ringFillColorVar, transition: 'stroke-dashoffset 0.4s ease' }} strokeWidth="10"
              strokeDasharray={ringCircumference}
              strokeDashoffset={ringOffset}
              strokeLinecap="round"
              transform="rotate(-90 66 66)"
            />
          </svg>
          <div className="ccb-health__ring-label" aria-live="polite">
            <span className="ccb-health__pct">{pct}%</span>
            <span className={`ccb-health__status ccb-health__status--${scoreClass}`}>
              {complianceLabel(pct)}
            </span>
          </div>
        </div>

        <ul className="ccb-checklist" aria-label="Compliance checks">
          {report.checks.map(check => {
            const icon = (
              <span className="ccb-checklist__icon" aria-hidden="true">
                {check.status === 'pass' ? (
                  <svg width="8" height="8" viewBox="0 0 15 15" fill="none">
                    <path d="M2.5 7.5l3.5 3.5 6.5-6.5" style={{ stroke: 'var(--white)' }} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                ) : (
                  <svg width="8" height="8" viewBox="0 0 15 15" fill="none">
                    <path d="M7.5 4v4.5M7.5 11h.01" style={{ stroke: 'var(--white)' }} strokeWidth="2" strokeLinecap="round" />
                  </svg>
                )}
              </span>
            );
            const actionable = check.status !== 'pass' && (check.fieldId || check.sectionId);
            return (
              <li key={check.id} className={`ccb-checklist__item ccb-checklist__item--${check.status}`}>
                {actionable ? (
                  <button
                    type="button"
                    className="ccb-checklist__btn"
                    onClick={() => onFocusCheck(check.sectionId, check.fieldId)}
                    title={check.hint ?? `Fix: ${check.label}`}
                  >
                    {icon}
                    <span className="ccb-checklist__label">{check.label}</span>
                  </button>
                ) : (
                  <>
                    {icon}
                    <span className="ccb-checklist__label" title={check.hint}>{check.label}</span>
                  </>
                )}
              </li>
            );
          })}
        </ul>
      </div>

      {hasIssues && (
        <p className="ccb-health__footer">
          Click a flagged check to jump to its setting. This is guidance, not legal advice.
        </p>
      )}
    </div>
  );
}
