import {
  classifyHydraulicState,
  createScenarioInitialState,
  estimateRecoverySeconds,
  stepSimulator,
  triggerDiagnosticPulse,
} from './physics';
import { PULSE_STEP_CM, SAFE_PULSE_CLEARANCE_CM, SCENARIO_LIST } from './scenarios';

describe('Hydraulic Simulator Physics Engine', () => {
  it('distinguishes all 6 scenarios coherently', () => {
    const normal = createScenarioInitialState('NORMAL');
    expect(normal.diagnosis).toBe('NORMAL');
    expect(normal.roadWet).toBe(false);
    expect(normal.overflowRisk).toBe('LOW');

    const heavy = createScenarioInitialState('HEAVY_RAINFALL');
    expect(heavy.diagnosis).toBe('HIGH_INFLOW');
    expect(heavy.outletDischargeLpm).toBeGreaterThan(normal.outletDischargeLpm);

    const inlet = createScenarioInitialState('INLET_BLOCKAGE');
    expect(inlet.diagnosis).toBe('SUSPECTED_BLOCKAGE');
    expect(inlet.diagnosisHeadline).toMatch(/INLET/i);
    expect(inlet.roadWet).toBe(true);
    expect(inlet.upstreamCm).toBeLessThan(4.5);

    const partial = createScenarioInitialState('PARTIAL_UNDERGROUND_BLOCKAGE');
    expect(partial.diagnosis).toBe('SUSPECTED_BLOCKAGE');
    expect(partial.lastPulseRecoverySeconds!).toBeGreaterThan(normal.lastPulseRecoverySeconds!);

    const full = createScenarioInitialState('FULL_UNDERGROUND_BLOCKAGE');
    expect(full.diagnosis).toBe('SUSPECTED_BLOCKAGE');
    expect(full.upstreamCm).toBeGreaterThan(full.downstreamCm + 5);

    const backwater = createScenarioInitialState('BACKWATER');
    expect(backwater.diagnosis).toBe('BACKWATER');
    expect(backwater.downstreamCm).toBeGreaterThanOrEqual(8.0);
  });

  it('adds +1.0 cm pulse when clearance is safe and advances AHDM steps', () => {
    const initial = createScenarioInitialState('NORMAL');
    const pulsed = triggerDiagnosticPulse(initial);

    expect(pulsed.safetySkipped).toBe(false);
    expect(pulsed.pulseActive).toBe(true);
    expect(pulsed.ahdmStep).toBe(3);
    expect(pulsed.upstreamCm).toBeCloseTo(initial.upstreamCm + PULSE_STEP_CM, 1);

    let next = pulsed;
    for (let i = 0; i < 8; i++) {
      next = stepSimulator(next, 1.0);
    }
    expect(next.ahdmStep).toBe(7);
    expect(next.pulseActive).toBe(false);
  });

  it('skips AHDM test pulse if upstream depth exceeds safe overflow clearance', () => {
    const full = createScenarioInitialState('FULL_UNDERGROUND_BLOCKAGE');
    const unsafeState = { ...full, upstreamCm: SAFE_PULSE_CLEARANCE_CM + 1.2 };
    const afterTrigger = triggerDiagnosticPulse(unsafeState);

    expect(afterTrigger.safetySkipped).toBe(true);
    expect(afterTrigger.pulseActive).toBe(false);
    expect(afterTrigger.overflowRisk).toBe('HIGH');
    expect(afterTrigger.upstreamCm).toBe(unsafeState.upstreamCm);
  });

  it('flags INCONCLUSIVE when road probe is wet alongside high upstream chamber level', () => {
    const result = classifyHydraulicState({
      upstreamCm: 6.0,
      downstreamCm: 5.0,
      outletDischargeLpm: 1.4,
      roadWet: true,
      recoverySeconds: 5.0,
      safetySkipped: false,
    });

    expect(result.diagnosis).toBe('INCONCLUSIVE');
    expect(result.headline).toMatch(/MANUAL INSPECTION/i);
  });

  it('shows monotonically slower recovery time as blockage ratio rises', () => {
    const r0 = estimateRecoverySeconds(0.0, 1.5);
    const r25 = estimateRecoverySeconds(0.25, 1.5);
    const r50 = estimateRecoverySeconds(0.5, 1.5);
    const r75 = estimateRecoverySeconds(0.75, 1.5);

    expect(r25).toBeGreaterThan(r0);
    expect(r50).toBeGreaterThan(r25);
    expect(r75).toBeGreaterThan(r50);
    expect(SCENARIO_LIST).toHaveLength(6);
  });
});
