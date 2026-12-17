export type ScenarioId =
  | 'NORMAL'
  | 'HEAVY_RAINFALL'
  | 'INLET_BLOCKAGE'
  | 'PARTIAL_UNDERGROUND_BLOCKAGE'
  | 'FULL_UNDERGROUND_BLOCKAGE'
  | 'BACKWATER';

export type DrainDiagnosisState =
  | 'NORMAL'
  | 'SUSPECTED_BLOCKAGE'
  | 'HIGH_INFLOW'
  | 'BACKWATER'
  | 'INCONCLUSIVE'
  | 'SENSOR_FAULT'
  | 'DEVICE_OFFLINE';

export type OverflowRisk = 'LOW' | 'MEDIUM' | 'HIGH';

export type AhdmStepId = 1 | 2 | 3 | 4 | 5 | 6 | 7;

export interface AhdmStepDef {
  id: AhdmStepId;
  code: string;
  label: string;
  detail: string;
}

export interface ScenarioSpec {
  id: ScenarioId;
  name: string;
  shortLabel: string;
  summary: string;
  rainInflowLpm: number;
  grateClogging: number; // 0..1
  pipeBlockage: number; // 0..1
  downstreamTailwaterCm: number;
}

export interface RuleTrigger {
  rule: string;
  observed: string;
  threshold: string;
  passed: boolean;
}

export interface SimulatorState {
  scenarioId: ScenarioId;
  timeSeconds: number;
  upstreamCm: number;
  downstreamCm: number;
  tankCm: number;
  roadWet: boolean;
  outletDischargeLpm: number;
  pulseActive: boolean;
  pulseElapsedSeconds: number;
  lastPulseRecoverySeconds: number | null;
  ahdmStep: AhdmStepId;
  safetySkipped: boolean;
  diagnosis: DrainDiagnosisState;
  diagnosisHeadline: string;
  overflowRisk: OverflowRisk;
  rulesFired: RuleTrigger[];
}
