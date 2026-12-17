import { useEffect, useState } from 'react';
import { AHDMStepper } from '../components/AHDMStepper';
import { DiagnosisPanel } from '../components/DiagnosisPanel';
import { MetricReadout } from '../components/MetricReadout';
import { SimulatorScene } from '../components/SimulatorScene';
import { Icon } from '../components/icons/Icon';
import { SCENARIO_LIST, SCENARIOS } from '../simulator/scenarios';
import {
  createScenarioInitialState,
  stepSimulator,
  triggerDiagnosticPulse,
} from '../simulator/physics';
import type { ScenarioId, SimulatorState } from '../simulator/types';
import '../components/Simulator.css';

export function SimulatorPage() {
  const [scenarioId, setScenarioId] = useState<ScenarioId>('NORMAL');
  const [simState, setSimState] = useState<SimulatorState>(() =>
    createScenarioInitialState('NORMAL'),
  );
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState<0.5 | 1 | 2>(1);

  useEffect(() => {
    if (!playing) return;
    const intervalMs = Math.round(1000 / speed);
    const id = window.setInterval(() => {
      setSimState((prev) => stepSimulator(prev, 1.0));
    }, intervalMs);
    return () => window.clearInterval(id);
  }, [playing, speed]);

  const handleSelectScenario = (nextId: ScenarioId) => {
    setScenarioId(nextId);
    setPlaying(false);
    setSimState(createScenarioInitialState(nextId));
  };

  const handleRunPulse = () => {
    setSimState((prev) => triggerDiagnosticPulse(prev));
    setPlaying(true);
  };

  const handleStep = () => {
    setPlaying(false);
    setSimState((prev) => stepSimulator(prev, 1.0));
  };

  const handleReset = () => {
    setPlaying(false);
    setSimState(createScenarioInitialState(scenarioId));
  };

  const spec = SCENARIOS[scenarioId];

  return (
    <div className="container">
      <div className="sim-layout">
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 'var(--space-3)',
          }}
        >
          <div>
            <div className="eyebrow">Flagship Interactive Hydraulic Model</div>
            <h1 style={{ marginBottom: 0 }}>Hydraulic Drain Simulator</h1>
          </div>
          <span className="badge badge--info">
            <Icon name="clock" size={14} />
            <span>Simulation: not measured data</span>
          </span>
        </div>

        {/* Scenario Selector */}
        <div role="group" aria-label="Drain condition scenarios" className="sim-scenarios">
          {SCENARIO_LIST.map((sc) => {
            const active = sc.id === scenarioId;
            return (
              <button
                key={sc.id}
                type="button"
                className={`sim-scenario-btn${active ? ' sim-scenario-btn--active' : ''}`}
                aria-pressed={active}
                onClick={() => handleSelectScenario(sc.id)}
              >
                {sc.name}
              </button>
            );
          })}
        </div>

        {/* Interactive SVG Scene */}
        <SimulatorScene state={simState} />

        {/* Live Simulation Readouts */}
        <div className="sim-readout-grid">
          <MetricReadout
            label="Upstream depth"
            value={simState.upstreamCm.toFixed(1)}
            unit="cm"
            note="10 x 10 x 15 cm chamber"
          />
          <MetricReadout
            label="Downstream depth"
            value={simState.downstreamCm.toFixed(1)}
            unit="cm"
            note="Outlet chamber"
          />
          <MetricReadout
            label="Outlet discharge"
            value={simState.outletDischargeLpm.toFixed(1)}
            unit="L/min"
            note="Estimated (orifice model)"
          />
          <MetricReadout
            label="Pulse recovery"
            value={
              simState.lastPulseRecoverySeconds !== null
                ? simState.lastPulseRecoverySeconds.toFixed(1)
                : 'Skipped'
            }
            unit={simState.lastPulseRecoverySeconds !== null ? 's' : ''}
            note={simState.safetySkipped ? 'Clearance safety lock' : '100 ml = +1.0 cm pulse'}
          />
          <MetricReadout
            label="Overflow risk"
            value={simState.overflowRisk}
            unit=""
            note={`t = ${simState.timeSeconds.toFixed(0)} s`}
          />
        </div>

        {/* Controls Row */}
        <div className="panel sim-controls">
          <button type="button" className="btn btn--primary" onClick={handleRunPulse}>
            <Icon name="servo" size={16} />
            <span>Run diagnostic test</span>
          </button>
          <button
            type="button"
            className="btn btn--secondary"
            onClick={() => setPlaying((v) => !v)}
          >
            <span>{playing ? 'Pause' : 'Play'}</span>
          </button>
          <button type="button" className="btn btn--secondary" onClick={handleStep}>
            <span>Step (+1 s)</span>
          </button>
          <button type="button" className="btn btn--ghost" onClick={handleReset}>
            <span>Reset</span>
          </button>

          <div
            style={{
              marginLeft: 'auto',
              display: 'inline-flex',
              alignItems: 'center',
              gap: 'var(--space-2)',
            }}
            role="group"
            aria-label="Simulation speed"
          >
            <span className="mono" style={{ fontSize: 'var(--text-xs)' }}>
              Speed:
            </span>
            {([0.5, 1, 2] as const).map((s) => (
              <button
                key={s}
                type="button"
                className={`btn ${speed === s ? 'btn--secondary' : 'btn--ghost'}`}
                aria-pressed={speed === s}
                onClick={() => setSpeed(s)}
              >
                {s}x
              </button>
            ))}
          </div>
        </div>

        {/* Accessible screen-reader announcement */}
        <div className="sr-only" aria-live="polite">
          Scenario {spec.name}. Diagnosis: {simState.diagnosisHeadline}. Step {simState.ahdmStep} of
          7. Upstream {simState.upstreamCm.toFixed(1)} centimetres, downstream{' '}
          {simState.downstreamCm.toFixed(1)} centimetres.
        </div>

        {/* Diagnosis & Rule Explanation */}
        <DiagnosisPanel
          diagnosis={simState.diagnosis}
          headline={simState.diagnosisHeadline}
          overflowRisk={simState.overflowRisk}
          rulesFired={simState.rulesFired}
          isSimulated
        />

        {/* 7-Step AHDM Timeline */}
        <AHDMStepper currentStep={simState.ahdmStep} safetySkipped={simState.safetySkipped} />

        {/* Physics Model & Limits Disclosure */}
        <details className="panel">
          <summary style={{ cursor: 'pointer', fontWeight: 600 }}>
            Model equations, assumptions & physical limits (read before citing)
          </summary>
          <div style={{ marginTop: 'var(--space-4)', fontSize: 'var(--text-sm)' }}>
            <p>
              This simulator solves a simplified mass-balance and orifice/pipe-resistance equation
              for the benchtop expo rig (two <code>10 × 10 × 15 cm</code> chambers connected by a{' '}
              <code>36 mm</code> pipe, plus a <code>100 ml</code> pulse flap adding{' '}
              <code>+1.0 cm</code> to the upstream chamber).
            </p>
            <ul>
              <li>
                <strong>Pipe flow</strong>:{' '}
                <code>Q_pipe = K_pipe · (1 − blockage) · √|h_up − h_down|</code>
              </li>
              <li>
                <strong>Inlet flow</strong>: <code>Q_inlet = Q_rain · (1 − grateClog)</code>; high
                grate clogging triggers <code>road_wet = true</code> on the roadside ponding probe.
              </li>
              <li>
                <strong>Limits</strong>: Does not simulate turbulent transient waves, irregular silt
                shapes, or full-scale municipal sewer networks. Thresholds shown are{' '}
                <em>uncalibrated defaults</em> awaiting physical runs E01–E08.
              </li>
            </ul>
          </div>
        </details>
      </div>
    </div>
  );
}
