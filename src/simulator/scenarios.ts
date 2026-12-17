import type { AhdmStepDef, ScenarioId, ScenarioSpec } from './types';

export const CHAMBER_MAX_DEPTH_CM = 15.0;
export const OVERFLOW_CREST_CM = 13.5;
export const SAFE_PULSE_CLEARANCE_CM = 10.5;
export const CHAMBER_AREA_CM2 = 100.0; // 10 cm x 10 cm chamber -> 100 ml = +1.0 cm rise
export const PULSE_VOLUME_ML = 100.0;
export const PULSE_STEP_CM = PULSE_VOLUME_ML / CHAMBER_AREA_CM2; // 1.0 cm

/**
 * Uncalibrated default thresholds for the benchtop expo rig.
 * Must be replaced via Experiments E01-E08 once physical hardware is calibrated.
 */
export const DEFAULT_THRESHOLDS = {
  clearHeadDiffMaxCm: 3.0,
  clearRecoveryMaxS: 6.5,
  highInflowUpstreamMinCm: 7.5,
  highInflowDischargeMinLpm: 1.5,
  backwaterDownstreamMinCm: 8.0,
  highRiskUpstreamCm: 10.5,
  mediumRiskUpstreamCm: 7.5,
} as const;

export const SCENARIOS: Record<ScenarioId, ScenarioSpec> = {
  NORMAL: {
    id: 'NORMAL',
    name: 'Normal flow',
    shortLabel: 'Normal',
    summary: 'Light steady runoff with unobstructed grate and clear 36 mm underground pipe.',
    rainInflowLpm: 0.9,
    grateClogging: 0.0,
    pipeBlockage: 0.0,
    downstreamTailwaterCm: 1.5,
  },
  HEAVY_RAINFALL: {
    id: 'HEAVY_RAINFALL',
    name: 'Heavy rainfall',
    shortLabel: 'Heavy rain',
    summary:
      'Intense monsoon inflow into a clear grate and clear pipe; high levels in both chambers.',
    rainInflowLpm: 2.6,
    grateClogging: 0.0,
    pipeBlockage: 0.0,
    downstreamTailwaterCm: 3.0,
  },
  INLET_BLOCKAGE: {
    id: 'INLET_BLOCKAGE',
    name: 'Inlet / grate blockage',
    shortLabel: 'Inlet block',
    summary:
      'Plastic and leaf litter choke the roadside grate: water ponds on the road while the upstream chamber stays low.',
    rainInflowLpm: 1.8,
    grateClogging: 0.88,
    pipeBlockage: 0.05,
    downstreamTailwaterCm: 1.2,
  },
  PARTIAL_UNDERGROUND_BLOCKAGE: {
    id: 'PARTIAL_UNDERGROUND_BLOCKAGE',
    name: 'Partial underground blockage',
    shortLabel: 'Partial pipe',
    summary:
      'Subsurface sediment restricts 65% of the connecting pipe: upstream rises and pulse recovery slows markedly.',
    rainInflowLpm: 1.2,
    grateClogging: 0.0,
    pipeBlockage: 0.65,
    downstreamTailwaterCm: 1.4,
  },
  FULL_UNDERGROUND_BLOCKAGE: {
    id: 'FULL_UNDERGROUND_BLOCKAGE',
    name: 'Full underground blockage',
    shortLabel: 'Full block',
    summary:
      'Pipe is fully obstructed: upstream chamber fills toward overflow crest while downstream remains near empty.',
    rainInflowLpm: 1.4,
    grateClogging: 0.0,
    pipeBlockage: 0.99,
    downstreamTailwaterCm: 1.0,
  },
  BACKWATER: {
    id: 'BACKWATER',
    name: 'Downstream backwater',
    shortLabel: 'Backwater',
    summary:
      'Downstream outfall is surcharged, backing water into both chambers despite low local pipe clogging.',
    rainInflowLpm: 1.1,
    grateClogging: 0.0,
    pipeBlockage: 0.05,
    downstreamTailwaterCm: 9.8,
  },
};

export const SCENARIO_LIST: ScenarioSpec[] = [
  SCENARIOS.NORMAL,
  SCENARIOS.HEAVY_RAINFALL,
  SCENARIOS.INLET_BLOCKAGE,
  SCENARIOS.PARTIAL_UNDERGROUND_BLOCKAGE,
  SCENARIOS.FULL_UNDERGROUND_BLOCKAGE,
  SCENARIOS.BACKWATER,
];

export const AHDM_STEPS: AhdmStepDef[] = [
  {
    id: 1,
    code: 'MEASURE_BASELINE',
    label: '1. Measure levels',
    detail: 'Sample upstream, downstream, tank depths and roadside ponding probe.',
  },
  {
    id: 2,
    code: 'SAFETY_CHECK',
    label: '2. Overflow safety check',
    detail: `Confirm upstream <= ${SAFE_PULSE_CLEARANCE_CM.toFixed(1)} cm before opening servo.`,
  },
  {
    id: 3,
    code: 'RELEASE_PULSE',
    label: '3. Release 100 ml pulse',
    detail: 'Actuate SG90 flap to inject calibrated +1.0 cm head into upstream chamber.',
  },
  {
    id: 4,
    code: 'MEASURE_RESPONSE',
    label: '4. Track recovery',
    detail: 'Measure time for upstream level to settle back toward pre-pulse depth.',
  },
  {
    id: 5,
    code: 'COMPARE_BASELINE',
    label: '5. Compare baseline',
    detail: 'Evaluate head difference, discharge rate, and recovery vs. clear-drain table.',
  },
  {
    id: 6,
    code: 'CLASSIFY_STATE',
    label: '6. Classify condition',
    detail: 'Assign NORMAL, HIGH_INFLOW, SUSPECTED_BLOCKAGE, BACKWATER, or INCONCLUSIVE.',
  },
  {
    id: 7,
    code: 'EMIT_ACTION',
    label: '7. Flag / inspect',
    detail: 'Update dashboard risk level and issue alert or manual inspection request.',
  },
];
