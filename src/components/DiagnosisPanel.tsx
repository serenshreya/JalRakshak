import type { DrainDiagnosisState, OverflowRisk, RuleTrigger } from '../simulator/types';
import { StatusBadge } from './StatusBadge';
import { Icon } from './icons/Icon';

interface DiagnosisPanelProps {
  diagnosis: DrainDiagnosisState;
  headline: string;
  overflowRisk: OverflowRisk;
  rulesFired: RuleTrigger[];
  isSimulated?: boolean;
}

export function DiagnosisPanel({
  diagnosis,
  headline,
  overflowRisk,
  rulesFired,
  isSimulated = false,
}: DiagnosisPanelProps) {
  const riskSegments = overflowRisk === 'HIGH' ? 3 : overflowRisk === 'MEDIUM' ? 2 : 1;
  const riskColor =
    overflowRisk === 'HIGH'
      ? 'var(--color-red)'
      : overflowRisk === 'MEDIUM'
        ? 'var(--color-amber)'
        : 'var(--color-ok)';

  return (
    <section className="panel" aria-labelledby="diagnosis-heading">
      <div className="diagnosis-panel__header">
        <div>
          <div className="eyebrow">
            {isSimulated ? 'Simulated Diagnosis Output' : 'Hydraulic Diagnosis'}
          </div>
          <h2 id="diagnosis-heading" className="diagnosis-panel__title">
            {headline}
          </h2>
        </div>
        <StatusBadge state={diagnosis} />
      </div>

      <div className="risk-row">
        <span className="risk-row__label">Overflow risk:</span>
        <div className="risk-bars" aria-hidden="true">
          {[1, 2, 3].map((idx) => (
            <span
              key={idx}
              className="risk-bars__seg"
              style={{
                background: idx <= riskSegments ? riskColor : 'var(--color-drain-100)',
              }}
            />
          ))}
        </div>
        <span className="mono" style={{ fontWeight: 600, color: riskColor }}>
          {overflowRisk} ({riskSegments}/3)
        </span>
      </div>

      <h3 style={{ marginTop: 'var(--space-4)', fontSize: 'var(--text-sm)' }}>
        Why this diagnosis (uncalibrated default thresholds)
      </h3>
      <div
        className="table-scroll"
        tabIndex={0}
        role="region"
        aria-label="Diagnostic rule checks table"
      >
        <table className="data-table">
          <thead>
            <tr>
              <th scope="col">Rule check</th>
              <th scope="col">Observed</th>
              <th scope="col">Threshold</th>
              <th scope="col">Outcome</th>
            </tr>
          </thead>
          <tbody>
            {rulesFired.map((rule) => (
              <tr key={rule.rule}>
                <td>{rule.rule}</td>
                <td className="mono">{rule.observed}</td>
                <td className="mono">{rule.threshold}</td>
                <td>
                  <span className={rule.passed ? 'badge badge--ok' : 'badge badge--amber'}>
                    <Icon name={rule.passed ? 'check' : 'alert'} size={12} />
                    <span>{rule.passed ? 'PASS' : 'TRIGGERED'}</span>
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
