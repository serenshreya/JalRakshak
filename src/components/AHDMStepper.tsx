import { AHDM_STEPS } from '../simulator/scenarios';
import type { AhdmStepId } from '../simulator/types';

export function AHDMStepper({
  currentStep,
  safetySkipped,
}: {
  currentStep: AhdmStepId;
  safetySkipped: boolean;
}) {
  return (
    <section className="panel" aria-labelledby="ahdm-stepper-heading">
      <div className="eyebrow">Active Hydraulic Diagnostic Mechanism (7 steps)</div>
      <h2 id="ahdm-stepper-heading" style={{ fontSize: 'var(--text-xl)' }}>
        Diagnostic sequence timeline
      </h2>
      <ol className="ahdm-stepper">
        {AHDM_STEPS.map((step) => {
          const isCurrent = step.id === currentStep;
          const isDone = step.id < currentStep;
          const isSkippedPulse = safetySkipped && (step.id === 3 || step.id === 4);
          return (
            <li
              key={step.id}
              className={`ahdm-step${isCurrent ? ' ahdm-step--active' : ''}${isDone ? ' ahdm-step--done' : ''}${isSkippedPulse ? ' ahdm-step--skipped' : ''}`}
              aria-current={isCurrent ? 'step' : undefined}
            >
              <div className="ahdm-step__code mono">{step.code}</div>
              <div className="ahdm-step__label">{step.label}</div>
              <div className="ahdm-step__detail">
                {isSkippedPulse
                  ? 'Skipped by local safety rule (clearance exceeded).'
                  : step.detail}
              </div>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
