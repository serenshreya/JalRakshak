import {
  CHAMBER_AREA_CM2,
  CHAMBER_MAX_DEPTH_CM,
  DEFAULT_THRESHOLDS,
  OVERFLOW_CREST_CM,
  PULSE_STEP_CM,
  SAFE_PULSE_CLEARANCE_CM,
  SCENARIOS,
} from './scenarios';
import type {
  AhdmStepId,
  DrainDiagnosisState,
  OverflowRisk,
  RuleTrigger,
  ScenarioId,
  SimulatorState,
} from './types';

// Hydraulic resistance constants calibrated for the 36 mm pipe / 10x10 cm benchtop model.
// These represent a simplified orifice/pipe-resistance approximation (not CFD).
const K_PIPE_LPM_PER_SQRT_CM = 2.2;
const K_OUTLET_LPM_PER_SQRT_CM = 1.25;
const TANK_AREA_CM2 = 400.0;
const LPM_TO_CM3_PER_S = 1000.0 / 60.0;

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

function round1(value: number): number {
  return Math.round(value * 10) / 10;
}

export function computePipeFlowLpm(
  upstreamCm: number,
  downstreamCm: number,
  pipeBlockage: number,
): number {
  const openFraction = clamp(1 - pipeBlockage, 0.01, 1);
  const headDiff = upstreamCm - downstreamCm;
  const sign = headDiff >= 0 ? 1 : -1;
  return sign * K_PIPE_LPM_PER_SQRT_CM * openFraction * Math.sqrt(Math.abs(headDiff));
}

export function computeOutletDischargeLpm(downstreamCm: number, tailwaterCm: number): number {
  const netHead = Math.max(0, downstreamCm - tailwaterCm * 0.88);
  return K_OUTLET_LPM_PER_SQRT_CM * Math.sqrt(netHead);
}

export function estimateRecoverySeconds(pipeBlockage: number, backwaterCm: number): number {
  // Base clear-drain recovery ~3.5 s; increases sharply as open cross-section narrows.
  const openFraction = clamp(1 - pipeBlockage, 0.05, 1);
  const backwaterPenalty = backwaterCm > 6.0 ? (backwaterCm - 6.0) * 1.1 : 0;
  return round1(3.5 / Math.pow(openFraction, 1.35) + backwaterPenalty);
}

export function classifyHydraulicState(params: {
  upstreamCm: number;
  downstreamCm: number;
  outletDischargeLpm: number;
  roadWet: boolean;
  recoverySeconds: number | null;
  safetySkipped: boolean;
}): {
  diagnosis: DrainDiagnosisState;
  headline: string;
  overflowRisk: OverflowRisk;
  rulesFired: RuleTrigger[];
} {
  const headDiff = round1(params.upstreamCm - params.downstreamCm);
  const recovery = params.recoverySeconds;

  let overflowRisk: OverflowRisk = 'LOW';
  if (params.upstreamCm >= DEFAULT_THRESHOLDS.highRiskUpstreamCm || params.roadWet) {
    overflowRisk = 'HIGH';
  } else if (
    params.upstreamCm >= DEFAULT_THRESHOLDS.mediumRiskUpstreamCm ||
    params.downstreamCm >= DEFAULT_THRESHOLDS.backwaterDownstreamMinCm
  ) {
    overflowRisk = 'MEDIUM';
  }

  const rules: RuleTrigger[] = [
    {
      rule: 'Safe AHDM pulse clearance',
      observed: `${params.upstreamCm.toFixed(1)} cm`,
      threshold: `<= ${SAFE_PULSE_CLEARANCE_CM.toFixed(1)} cm`,
      passed: !params.safetySkipped,
    },
    {
      rule: 'Roadside grate ponding probe',
      observed: params.roadWet ? 'WET (ponding)' : 'DRY',
      threshold: 'DRY for clear inlet',
      passed: !params.roadWet,
    },
    {
      rule: 'Chamber head differential (Δh)',
      observed: `${headDiff.toFixed(1)} cm`,
      threshold: `<= ${DEFAULT_THRESHOLDS.clearHeadDiffMaxCm.toFixed(1)} cm`,
      passed: headDiff <= DEFAULT_THRESHOLDS.clearHeadDiffMaxCm,
    },
    {
      rule: 'Downstream backwater threshold',
      observed: `${params.downstreamCm.toFixed(1)} cm`,
      threshold: `< ${DEFAULT_THRESHOLDS.backwaterDownstreamMinCm.toFixed(1)} cm`,
      passed: params.downstreamCm < DEFAULT_THRESHOLDS.backwaterDownstreamMinCm,
    },
    {
      rule: 'AHDM pulse recovery time',
      observed: recovery !== null ? `${recovery.toFixed(1)} s` : 'Pending / skipped',
      threshold: `<= ${DEFAULT_THRESHOLDS.clearRecoveryMaxS.toFixed(1)} s`,
      passed: recovery === null || recovery <= DEFAULT_THRESHOLDS.clearRecoveryMaxS,
    },
  ];

  // Priority classification order (rules first; never guess when conflicting)
  if (params.safetySkipped) {
    return {
      diagnosis: 'SUSPECTED_BLOCKAGE',
      headline: 'PULSE SKIPPED — HIGH OVERFLOW RISK (INSPECT IMMEDIATELY)',
      overflowRisk: 'HIGH',
      rulesFired: rules,
    };
  }

  if (params.roadWet && params.upstreamCm < 4.5) {
    return {
      diagnosis: 'SUSPECTED_BLOCKAGE',
      headline: 'INLET / GRATE BLOCKAGE SUSPECTED',
      overflowRisk: 'HIGH',
      rulesFired: rules,
    };
  }

  if (
    params.downstreamCm >= DEFAULT_THRESHOLDS.backwaterDownstreamMinCm &&
    headDiff <= DEFAULT_THRESHOLDS.clearHeadDiffMaxCm
  ) {
    return {
      diagnosis: 'BACKWATER',
      headline: 'DOWNSTREAM BACKWATER DETECTED',
      overflowRisk,
      rulesFired: rules,
    };
  }

  if (
    headDiff > DEFAULT_THRESHOLDS.clearHeadDiffMaxCm ||
    (recovery !== null && recovery > DEFAULT_THRESHOLDS.clearRecoveryMaxS)
  ) {
    return {
      diagnosis: 'SUSPECTED_BLOCKAGE',
      headline: 'UNDERGROUND BLOCKAGE SUSPECTED',
      overflowRisk,
      rulesFired: rules,
    };
  }

  if (
    params.upstreamCm >= DEFAULT_THRESHOLDS.highInflowUpstreamMinCm &&
    params.outletDischargeLpm >= DEFAULT_THRESHOLDS.highInflowDischargeMinLpm
  ) {
    return {
      diagnosis: 'HIGH_INFLOW',
      headline: 'HIGH INFLOW (CLEAR DRAIN — HEAVY RAINFALL)',
      overflowRisk,
      rulesFired: rules,
    };
  }

  if (params.roadWet && params.upstreamCm >= 4.5) {
    return {
      diagnosis: 'INCONCLUSIVE',
      headline: 'INCONCLUSIVE — REQUEST MANUAL INSPECTION',
      overflowRisk,
      rulesFired: rules,
    };
  }

  return {
    diagnosis: 'NORMAL',
    headline: 'NORMAL DRAINAGE',
    overflowRisk,
    rulesFired: rules,
  };
}

export function createScenarioInitialState(scenarioId: ScenarioId): SimulatorState {
  const spec = SCENARIOS[scenarioId];
  // Compute deterministic quasi-steady state after 30 s settling so switching scenarios shows realistic chamber physics.
  let hUp = 2.0;
  let hDown = Math.max(1.0, spec.downstreamTailwaterCm * 0.9);
  let tankCm = 4.0;
  const dt = 0.5;

  for (let i = 0; i < 160; i++) {
    const qInletLpm = spec.rainInflowLpm * (1 - spec.grateClogging);
    const qPipeLpm = computePipeFlowLpm(hUp, hDown, spec.pipeBlockage);
    const qOutLpm = computeOutletDischargeLpm(hDown, spec.downstreamTailwaterCm);

    hUp = clamp(
      hUp + ((qInletLpm - qPipeLpm) * LPM_TO_CM3_PER_S * dt) / CHAMBER_AREA_CM2,
      0.5,
      OVERFLOW_CREST_CM,
    );
    hDown = clamp(
      hDown + ((qPipeLpm - qOutLpm) * LPM_TO_CM3_PER_S * dt) / CHAMBER_AREA_CM2,
      Math.max(0.5, spec.downstreamTailwaterCm * 0.85),
      OVERFLOW_CREST_CM,
    );
    tankCm = clamp(
      tankCm + ((qOutLpm - spec.rainInflowLpm * 0.9) * LPM_TO_CM3_PER_S * dt) / TANK_AREA_CM2,
      2.0,
      14.0,
    );
  }

  const roadWet = spec.rainInflowLpm > 0.3 && spec.grateClogging >= 0.6;
  const qOut = round1(computeOutletDischargeLpm(hDown, spec.downstreamTailwaterCm));
  const recovery = estimateRecoverySeconds(spec.pipeBlockage, spec.downstreamTailwaterCm);

  const classified = classifyHydraulicState({
    upstreamCm: round1(hUp),
    downstreamCm: round1(hDown),
    outletDischargeLpm: qOut,
    roadWet,
    recoverySeconds: recovery,
    safetySkipped: hUp > SAFE_PULSE_CLEARANCE_CM && spec.pipeBlockage > 0.8,
  });

  return {
    scenarioId,
    timeSeconds: 0,
    upstreamCm: round1(hUp),
    downstreamCm: round1(hDown),
    tankCm: round1(tankCm),
    roadWet,
    outletDischargeLpm: qOut,
    pulseActive: false,
    pulseElapsedSeconds: 0,
    lastPulseRecoverySeconds: recovery,
    ahdmStep: 1,
    safetySkipped: false,
    diagnosis: classified.diagnosis,
    diagnosisHeadline: classified.headline,
    overflowRisk: classified.overflowRisk,
    rulesFired: classified.rulesFired,
  };
}

export function triggerDiagnosticPulse(state: SimulatorState): SimulatorState {
  if (state.upstreamCm > SAFE_PULSE_CLEARANCE_CM) {
    const classified = classifyHydraulicState({
      upstreamCm: state.upstreamCm,
      downstreamCm: state.downstreamCm,
      outletDischargeLpm: state.outletDischargeLpm,
      roadWet: state.roadWet,
      recoverySeconds: null,
      safetySkipped: true,
    });
    return {
      ...state,
      ahdmStep: 2,
      pulseActive: false,
      safetySkipped: true,
      lastPulseRecoverySeconds: null,
      diagnosis: classified.diagnosis,
      diagnosisHeadline: classified.headline,
      overflowRisk: classified.overflowRisk,
      rulesFired: classified.rulesFired,
    };
  }

  return {
    ...state,
    ahdmStep: 3,
    pulseActive: true,
    pulseElapsedSeconds: 0,
    safetySkipped: false,
    upstreamCm: round1(clamp(state.upstreamCm + PULSE_STEP_CM, 0.5, CHAMBER_MAX_DEPTH_CM)),
  };
}

export function stepSimulator(state: SimulatorState, dtSeconds = 1.0): SimulatorState {
  const spec = SCENARIOS[state.scenarioId];
  const qInletLpm = spec.rainInflowLpm * (1 - spec.grateClogging);

  let hUp = state.upstreamCm;
  let hDown = state.downstreamCm;
  let tankCm = state.tankCm;

  const subSteps = Math.max(1, Math.round(dtSeconds / 0.25));
  const subDt = dtSeconds / subSteps;

  for (let i = 0; i < subSteps; i++) {
    const qPipe = computePipeFlowLpm(hUp, hDown, spec.pipeBlockage);
    const qOut = computeOutletDischargeLpm(hDown, spec.downstreamTailwaterCm);
    hUp = clamp(
      hUp + ((qInletLpm - qPipe) * LPM_TO_CM3_PER_S * subDt) / CHAMBER_AREA_CM2,
      0.5,
      OVERFLOW_CREST_CM,
    );
    hDown = clamp(
      hDown + ((qPipe - qOut) * LPM_TO_CM3_PER_S * subDt) / CHAMBER_AREA_CM2,
      Math.max(0.5, spec.downstreamTailwaterCm * 0.85),
      OVERFLOW_CREST_CM,
    );
    tankCm = clamp(
      tankCm + ((qOut - spec.rainInflowLpm * 0.9) * LPM_TO_CM3_PER_S * subDt) / TANK_AREA_CM2,
      2.0,
      14.0,
    );
  }

  const nextTime = round1(state.timeSeconds + dtSeconds);
  const qOutLpm = round1(computeOutletDischargeLpm(hDown, spec.downstreamTailwaterCm));
  const recoveryEstimate = estimateRecoverySeconds(spec.pipeBlockage, spec.downstreamTailwaterCm);

  let nextStep: AhdmStepId = state.ahdmStep;
  let nextPulseActive = state.pulseActive;
  let nextPulseElapsed = state.pulseElapsedSeconds;

  if (state.pulseActive) {
    nextPulseElapsed = round1(state.pulseElapsedSeconds + dtSeconds);
    if (nextPulseElapsed < 1.5) {
      nextStep = 3;
    } else if (nextPulseElapsed < Math.min(recoveryEstimate, 8.0)) {
      nextStep = 4;
    } else if (nextPulseElapsed < Math.min(recoveryEstimate, 8.0) + 1.5) {
      nextStep = 5;
    } else {
      nextStep = 7;
      nextPulseActive = false;
    }
  } else if (state.safetySkipped) {
    nextStep = 7;
  } else if (state.ahdmStep < 6) {
    nextStep = ((state.ahdmStep + 1) as AhdmStepId) <= 6 ? ((state.ahdmStep + 1) as AhdmStepId) : 6;
  } else {
    nextStep = 7;
  }

  const classified = classifyHydraulicState({
    upstreamCm: round1(hUp),
    downstreamCm: round1(hDown),
    outletDischargeLpm: qOutLpm,
    roadWet: state.roadWet,
    recoverySeconds: state.safetySkipped ? null : recoveryEstimate,
    safetySkipped: state.safetySkipped,
  });

  return {
    ...state,
    timeSeconds: nextTime,
    upstreamCm: round1(hUp),
    downstreamCm: round1(hDown),
    tankCm: round1(tankCm),
    outletDischargeLpm: qOutLpm,
    pulseActive: nextPulseActive,
    pulseElapsedSeconds: nextPulseElapsed,
    lastPulseRecoverySeconds: state.safetySkipped ? null : recoveryEstimate,
    ahdmStep: nextStep,
    diagnosis: classified.diagnosis,
    diagnosisHeadline: classified.headline,
    overflowRisk: classified.overflowRisk,
    rulesFired: classified.rulesFired,
  };
}
