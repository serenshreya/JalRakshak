import { useEffect, useRef, useState } from 'react';
import { DiagnosisPanel } from '../components/DiagnosisPanel';
import { LevelChart, type ChartPoint } from '../components/LevelChart';
import { MetricReadout } from '../components/MetricReadout';
import { StatusBadge } from '../components/StatusBadge';
import { Icon } from '../components/icons/Icon';
import { useAppContext } from '../context/appContextValue';
import { api, getLiveWsUrl, type ReplayFrame } from '../services/api';
import {
  classifyHydraulicState,
  createScenarioInitialState,
  stepSimulator,
  triggerDiagnosticPulse,
} from '../simulator/physics';
import { SCENARIOS } from '../simulator/scenarios';
import type { ScenarioId, SimulatorState } from '../simulator/types';
import '../components/Simulator.css';

const FALLBACK_REPLAY_FRAMES: ReplayFrame[] = [
  {
    tick: 0,
    phase: 'Normal baseline',
    upstream_cm: 2.0,
    downstream_cm: 1.8,
    tank_cm: 4.2,
    road_wet: false,
    pump_state: true,
    servo_state: false,
    recovery_time_s: 3.5,
  },
  {
    tick: 2,
    phase: 'Heavy rainfall onset',
    upstream_cm: 5.4,
    downstream_cm: 4.8,
    tank_cm: 4.8,
    road_wet: false,
    pump_state: true,
    servo_state: false,
    recovery_time_s: 3.6,
  },
  {
    tick: 4,
    phase: 'Heavy rainfall peak (clear)',
    upstream_cm: 8.4,
    downstream_cm: 7.0,
    tank_cm: 5.5,
    road_wet: false,
    pump_state: true,
    servo_state: false,
    recovery_time_s: 3.7,
  },
  {
    tick: 6,
    phase: 'Debris inserted (65% pipe clog)',
    upstream_cm: 8.9,
    downstream_cm: 4.1,
    tank_cm: 5.3,
    road_wet: false,
    pump_state: true,
    servo_state: false,
    recovery_time_s: null,
  },
  {
    tick: 8,
    phase: 'AHDM 100 ml pulse triggered',
    upstream_cm: 9.9,
    downstream_cm: 3.9,
    tank_cm: 5.1,
    road_wet: false,
    pump_state: true,
    servo_state: true,
    recovery_time_s: 14.4,
  },
  {
    tick: 10,
    phase: 'Slow recovery -> Blockage flagged',
    upstream_cm: 9.7,
    downstream_cm: 3.6,
    tank_cm: 5.0,
    road_wet: false,
    pump_state: true,
    servo_state: false,
    recovery_time_s: 14.4,
  },
  {
    tick: 12,
    phase: 'Debris removed -> Recovery',
    upstream_cm: 5.2,
    downstream_cm: 4.4,
    tank_cm: 5.3,
    road_wet: false,
    pump_state: true,
    servo_state: false,
    recovery_time_s: 3.8,
  },
  {
    tick: 14,
    phase: 'Returned to clear normal',
    upstream_cm: 2.3,
    downstream_cm: 2.0,
    tank_cm: 4.5,
    road_wet: false,
    pump_state: true,
    servo_state: false,
    recovery_time_s: 3.5,
  },
];

export function DashboardPage() {
  const { mode, setModeMeta } = useAppContext();
  const [simScenario, setSimScenario] = useState<ScenarioId>('PARTIAL_UNDERGROUND_BLOCKAGE');
  const [simState, setSimState] = useState<SimulatorState>(() =>
    createScenarioInitialState('PARTIAL_UNDERGROUND_BLOCKAGE'),
  );
  const [points, setPoints] = useState<ChartPoint[]>([]);
  const [replayIdx, setReplayIdx] = useState(0);
  const [replayFrames, setReplayFrames] = useState<ReplayFrame[]>(FALLBACK_REPLAY_FRAMES);
  const [backendStatus, setBackendStatus] = useState<'connected' | 'offline'>('offline');
  const [liveState, setLiveState] = useState<SimulatorState | null>(null);
  const [lastUpdatedMs, setLastUpdatedMs] = useState<number | null>(null);
  const [dataAgeSec, setDataAgeSec] = useState<number>(0);
  const wsRef = useRef<WebSocket | null>(null);

  // Track data age every second for STALE detection
  useEffect(() => {
    const id = window.setInterval(() => {
      if (lastUpdatedMs !== null) {
        const age = Math.max(0, Math.round((Date.now() - lastUpdatedMs) / 1000));
        setDataAgeSec(age);
        if (mode === 'LIVE') {
          setModeMeta({
            mode: 'LIVE',
            deviceId: liveState ? 'JR-01' : null,
            lastSeenSeconds: age,
            isStale: age > 15 || !liveState,
          });
        }
      }
    }, 1000);
    return () => window.clearInterval(id);
  }, [lastUpdatedMs, mode, liveState, setModeMeta]);

  // Mode-specific data feed
  useEffect(() => {
    if (wsRef.current) {
      wsRef.current.close();
      wsRef.current = null;
    }

    if (mode === 'SIMULATED') {
      const initial = createScenarioInitialState(simScenario);
      setSimState(initial);
      setPoints([
        {
          label: '0s',
          upstreamCm: initial.upstreamCm,
          downstreamCm: initial.downstreamCm,
          tankCm: initial.tankCm,
          pulse: false,
        },
      ]);
      setLastUpdatedMs(Date.now());
      const timer = window.setInterval(() => {
        setSimState((prev) => {
          const next = stepSimulator(prev, 1.0);
          setPoints((pts) => [
            ...pts.slice(-24),
            {
              label: `${next.timeSeconds.toFixed(0)}s`,
              upstreamCm: next.upstreamCm,
              downstreamCm: next.downstreamCm,
              tankCm: next.tankCm,
              pulse: next.pulseActive,
            },
          ]);
          setLastUpdatedMs(Date.now());
          return next;
        });
      }, 1500);
      return () => window.clearInterval(timer);
    }

    if (mode === 'REPLAY') {
      api
        .replayFrames()
        .then((res) => {
          setBackendStatus('connected');
          if (res.frames.length > 0) setReplayFrames(res.frames);
        })
        .catch(() => {
          setBackendStatus('offline');
          setReplayFrames(FALLBACK_REPLAY_FRAMES);
        });
      setReplayIdx(0);
      setPoints([]);
      const timer = window.setInterval(() => {
        setReplayIdx((idx) => (idx + 1) % replayFrames.length);
      }, 1800);
      return () => window.clearInterval(timer);
    }

    // LIVE mode: query backend REST + WebSocket
    let cancelled = false;
    api
      .readings('LIVE', 30)
      .then((rows) => {
        if (cancelled) return;
        setBackendStatus('connected');
        if (rows.length > 0) {
          const mapped: ChartPoint[] = rows.map((r) => ({
            label: new Date(r.ts_utc).toLocaleTimeString([], { hour12: false }),
            upstreamCm: r.upstream_cm,
            downstreamCm: r.downstream_cm,
            tankCm: r.tank_cm,
            pulse: r.servo_state,
          }));
          setPoints(mapped);
          const last = rows[rows.length - 1];
          const cls = classifyHydraulicState({
            upstreamCm: last.upstream_cm,
            downstreamCm: last.downstream_cm,
            outletDischargeLpm: 1.0,
            roadWet: last.road_wet,
            recoverySeconds: null,
            safetySkipped: false,
          });
          setLiveState({
            scenarioId: 'NORMAL',
            timeSeconds: 0,
            upstreamCm: last.upstream_cm,
            downstreamCm: last.downstream_cm,
            tankCm: last.tank_cm,
            roadWet: last.road_wet,
            outletDischargeLpm: 1.0,
            pulseActive: last.servo_state,
            pulseElapsedSeconds: 0,
            lastPulseRecoverySeconds: null,
            ahdmStep: 1,
            safetySkipped: false,
            diagnosis: cls.diagnosis,
            diagnosisHeadline: cls.headline,
            overflowRisk: cls.overflowRisk,
            rulesFired: cls.rulesFired,
          });
          setLastUpdatedMs(new Date(last.ts_utc).getTime());
        } else {
          setPoints([]);
          setLiveState(null);
        }
      })
      .catch(() => {
        if (!cancelled) setBackendStatus('offline');
      });

    try {
      const ws = new WebSocket(getLiveWsUrl());
      wsRef.current = ws;
      ws.onmessage = (ev) => {
        const msg = JSON.parse(ev.data as string);
        if (msg.type === 'telemetry') {
          setBackendStatus('connected');
          setLastUpdatedMs(Date.now());
          setPoints((pts) => [
            ...pts.slice(-29),
            {
              label: new Date(msg.ts_utc).toLocaleTimeString([], { hour12: false }),
              upstreamCm: msg.upstream_cm,
              downstreamCm: msg.downstream_cm,
              tankCm: msg.tank_cm,
              pulse: msg.servo_state,
            },
          ]);
          setLiveState({
            scenarioId: 'NORMAL',
            timeSeconds: 0,
            upstreamCm: msg.upstream_cm,
            downstreamCm: msg.downstream_cm,
            tankCm: msg.tank_cm,
            roadWet: msg.road_wet,
            outletDischargeLpm: msg.discharge_lpm,
            pulseActive: msg.servo_state,
            pulseElapsedSeconds: 0,
            lastPulseRecoverySeconds: null,
            ahdmStep: 1,
            safetySkipped: false,
            diagnosis: msg.diagnosis,
            diagnosisHeadline: msg.headline,
            overflowRisk: msg.overflow_risk,
            rulesFired: msg.rules_fired ?? [],
          });
        }
      };
    } catch {
      // handled by stale badge
    }

    return () => {
      cancelled = true;
      wsRef.current?.close();
    };
  }, [mode, simScenario, replayFrames.length]);

  // Update REPLAY derived state on index tick
  useEffect(() => {
    if (mode !== 'REPLAY') return;
    const frame = replayFrames[replayIdx] ?? replayFrames[0];
    if (!frame) return;
    setPoints((pts) => [
      ...pts.slice(-19),
      {
        label: `T+${frame.tick}s`,
        upstreamCm: frame.upstream_cm,
        downstreamCm: frame.downstream_cm,
        tankCm: frame.tank_cm,
        pulse: frame.servo_state,
      },
    ]);
    setLastUpdatedMs(Date.now());
  }, [mode, replayIdx, replayFrames]);

  let activeView: SimulatorState | null = simState;
  if (mode === 'REPLAY') {
    const f = replayFrames[replayIdx] ?? replayFrames[0];
    const cls = classifyHydraulicState({
      upstreamCm: f.upstream_cm,
      downstreamCm: f.downstream_cm,
      outletDischargeLpm: 1.0,
      roadWet: f.road_wet,
      recoverySeconds: f.recovery_time_s,
      safetySkipped: false,
    });
    activeView = {
      scenarioId: 'NORMAL',
      timeSeconds: f.tick,
      upstreamCm: f.upstream_cm,
      downstreamCm: f.downstream_cm,
      tankCm: f.tank_cm,
      roadWet: f.road_wet,
      outletDischargeLpm: 1.0,
      pulseActive: f.servo_state,
      pulseElapsedSeconds: 0,
      lastPulseRecoverySeconds: f.recovery_time_s,
      ahdmStep: 1,
      safetySkipped: false,
      diagnosis: cls.diagnosis,
      diagnosisHeadline: `${f.phase} — ${cls.headline}`,
      overflowRisk: cls.overflowRisk,
      rulesFired: cls.rulesFired,
    };
  } else if (mode === 'LIVE') {
    activeView = liveState;
  }

  return (
    <div className="container container--wide">
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: 'var(--space-3)',
          marginBottom: 'var(--space-4)',
        }}
      >
        <div>
          <div className="eyebrow">Operations & Telemetry</div>
          <h1 style={{ marginBottom: 0 }}>Live Drainage Dashboard</h1>
        </div>
        <div
          style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--space-2)', alignItems: 'center' }}
        >
          <span className="badge badge--info">MODE: {mode}</span>
          {mode === 'LIVE' && (
            <span
              className={`badge ${dataAgeSec > 15 || !liveState ? 'badge--amber' : 'badge--ok'}`}
            >
              <Icon name={dataAgeSec > 15 || !liveState ? 'offline' : 'signal'} size={14} />
              <span>
                {liveState
                  ? dataAgeSec > 15
                    ? `STALE (${dataAgeSec} s ago)`
                    : `Online (${dataAgeSec} s ago)`
                  : backendStatus === 'offline'
                    ? 'Backend offline'
                    : 'DEVICE OFFLINE'}
              </span>
            </span>
          )}
          {activeView && <StatusBadge state={activeView.diagnosis} />}
        </div>
      </div>

      {mode === 'SIMULATED' && (
        <div className="panel" style={{ marginBottom: 'var(--space-4)' }}>
          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              gap: 'var(--space-2)',
              alignItems: 'center',
              justifyContent: 'space-between',
            }}
          >
            <div>
              <strong>Simulated node scenario:</strong>{' '}
              <span className="mono">{SCENARIOS[simScenario].name}</span>
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--space-2)' }}>
              {(Object.keys(SCENARIOS) as ScenarioId[]).map((sid) => (
                <button
                  key={sid}
                  type="button"
                  className={`btn ${simScenario === sid ? 'btn--primary' : 'btn--secondary'}`}
                  onClick={() => setSimScenario(sid)}
                >
                  {SCENARIOS[sid].shortLabel}
                </button>
              ))}
              <button
                type="button"
                className="btn btn--secondary"
                onClick={() => setSimState((p) => triggerDiagnosticPulse(p))}
              >
                <Icon name="servo" size={16} />
                <span>Trigger AHDM Pulse</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {mode === 'LIVE' && !activeView ? (
        <div className="panel">
          <h2>Waiting for ESP32 hardware telemetry</h2>
          <p>
            No live readings have been received by the FastAPI server yet (`POST /api/ingest`).
            Connect an ESP32 node or switch the header mode selector to <strong>SIMULATED</strong>{' '}
            or <strong>REPLAY</strong> to inspect the diagnostic workflow.
          </p>
        </div>
      ) : (
        activeView && (
          <>
            <div className="sim-readout-grid" style={{ marginBottom: 'var(--space-4)' }}>
              <MetricReadout
                label="Upstream depth"
                value={activeView.upstreamCm.toFixed(1)}
                unit="cm"
              />
              <MetricReadout
                label="Downstream depth"
                value={activeView.downstreamCm.toFixed(1)}
                unit="cm"
              />
              <MetricReadout
                label="Outlet discharge"
                value={activeView.outletDischargeLpm.toFixed(1)}
                unit="L/min"
                note="Estimated (tank balance)"
              />
              <MetricReadout
                label="Roadside probe"
                value={activeView.roadWet ? 'WET' : 'DRY'}
                unit=""
              />
              <MetricReadout
                label="Data age"
                value={lastUpdatedMs ? `${dataAgeSec}` : '—'}
                unit="s"
                note={mode}
              />
            </div>

            <div className="grid-12">
              <div style={{ gridColumn: '1 / -1' }}>
                <LevelChart points={points} />
              </div>
              <div style={{ gridColumn: '1 / -1' }}>
                <DiagnosisPanel
                  diagnosis={activeView.diagnosis}
                  headline={activeView.diagnosisHeadline}
                  overflowRisk={activeView.overflowRisk}
                  rulesFired={activeView.rulesFired}
                  isSimulated={mode !== 'LIVE'}
                />
              </div>
            </div>
          </>
        )
      )}
    </div>
  );
}
