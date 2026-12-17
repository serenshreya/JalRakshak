import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { BRAND } from '../config/brand';

const PITCH_BEATS = [
  {
    id: 'problem',
    label: '1. Problem',
    heading: 'Why passive sensors misread urban drains',
    body: 'Authorities usually discover clogged drains only after stormwater covers the street. A single water-level sensor cannot tell apart heavy rainfall in a clear drain, a surface grate blocked by plastic/leaves, and a subsurface pipe obstruction.',
  },
  {
    id: 'solution',
    label: '2. Solution',
    heading: 'Active Hydraulic Diagnostic Mechanism (AHDM)',
    body: 'When safe overflow clearance exists, an ESP32 opens an SG90 servo flap to release a calibrated ~100 ml pulse (+1.0 cm in a 10x10 cm chamber) and compares recovery time, head difference, and tank-balance discharge against a calibrated baseline.',
  },
  {
    id: 'demo',
    label: '3. Demo',
    heading: '2-3 Minute Live Expo Bench Script',
    body: '1) Normal rainfall (green LED, fast recovery). 2) Increase pump flow to Heavy Rainfall (high levels in both chambers, classified HIGH_INFLOW). 3) Insert 65% obstruction in the transparent pipe. 4) Trigger AHDM pulse -> slow recovery flags SUSPECTED_BLOCKAGE alert on dashboard. 5) Remove obstruction -> condition clears.',
  },
  {
    id: 'evidence',
    label: '4. Evidence',
    heading: 'Honest Validation Boundary',
    body: 'Published culvert/sewer studies establish passive IoT level monitoring. JalRakshak tests whether an active pulse improves separation of rainfall vs. inlet vs. underground blockages. Classification accuracy is marked "Not yet measured" until experiments E01-E08 (>= 5 runs each) are logged.',
  },
  {
    id: 'business',
    label: '5. Business',
    heading: 'Municipal & Campus Deployment Path',
    body: 'Bench prototype estimate is ~₹2,129. Real municipal nodes require IP67/IP68 ultrasonic or pressure sensors, debris-tolerant flushing valves, LoRaWAN/NB-IoT telemetry, and site calibration—targeted at municipal corporations, smart cities, industrial parks, and university campuses.',
  },
  {
    id: 'limits',
    label: '6. Limits',
    heading: 'What JalRakshak Does Not Do',
    body: 'It cannot prevent river flooding or rainfall exceeding network capacity, and it does not replace routine desilting—it directs maintenance crews to the exact blockage type earlier.',
  },
] as const;

const REAL_VS_FUTURE = [
  {
    area: 'Web platform, simulator & API',
    real: 'Working React + FastAPI + SQLite + WebSocket + RBAC',
    future: 'Cloud multi-tenant deployment + HTTPS domain',
  },
  {
    area: 'Active Hydraulic Diagnostic',
    real: 'Physics model + ESP32 firmware with local safety gate',
    future: 'Physical E01-E08 bench calibration (40+ runs)',
  },
  {
    area: 'Sensors & enclosure',
    real: 'Low-cost HC-SR04 + SG90 + pulsed probe bench rig',
    future: 'IP67/IP68 industrial probes + debris-proof valve',
  },
  {
    area: 'Classification accuracy',
    real: 'Not yet measured (rules use uncalibrated defaults)',
    future: 'Measured E01-E08 passive vs. active + ML check',
  },
];

export function JudgesModePage() {
  const [beatIdx, setBeatIdx] = useState(0);
  const [elapsedSec, setElapsedSec] = useState(0);
  const [running, setRunning] = useState(false);

  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => setElapsedSec((s) => s + 1), 1000);
    return () => window.clearInterval(id);
  }, [running]);

  const mins = String(Math.floor(elapsedSec / 60)).padStart(2, '0');
  const secs = String(elapsedSec % 60).padStart(2, '0');
  const beat = PITCH_BEATS[beatIdx];

  return (
    <div className="container">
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
          <div className="eyebrow">Expo Presenter Screen · {BRAND.moduleName}</div>
          <h1 style={{ marginBottom: 0 }}>Judges Mode</h1>
        </div>
        <div
          className="no-print"
          style={{ display: 'flex', gap: 'var(--space-2)', alignItems: 'center', flexWrap: 'wrap' }}
        >
          <span className="badge badge--info mono" aria-label="Presenter timer">
            {mins}:{secs} / 03:00
          </span>
          <button
            type="button"
            className="btn btn--secondary"
            onClick={() => setRunning((v) => !v)}
          >
            {running ? 'Pause timer' : 'Start timer'}
          </button>
          <button
            type="button"
            className="btn btn--ghost"
            onClick={() => {
              setRunning(false);
              setElapsedSec(0);
            }}
          >
            Reset
          </button>
          <button type="button" className="btn btn--primary" onClick={() => window.print()}>
            Print handout
          </button>
        </div>
      </div>

      {/* Stepper Tabs */}
      <div
        role="tablist"
        aria-label="Pitch flow steps"
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          gap: 'var(--space-2)',
          marginBottom: 'var(--space-4)',
        }}
      >
        {PITCH_BEATS.map((item, idx) => (
          <button
            key={item.id}
            type="button"
            role="tab"
            aria-selected={idx === beatIdx}
            className={`btn ${idx === beatIdx ? 'btn--primary' : 'btn--secondary'}`}
            onClick={() => setBeatIdx(idx)}
          >
            {item.label}
          </button>
        ))}
      </div>

      {/* Active Beat Panel */}
      <section className="panel" style={{ marginBottom: 'var(--space-6)' }}>
        <div className="eyebrow">{beat.label}</div>
        <h2>{beat.heading}</h2>
        <p style={{ fontSize: 'var(--text-lg)' }}>{beat.body}</p>
        <div
          className="no-print"
          style={{ display: 'flex', gap: 'var(--space-3)', flexWrap: 'wrap' }}
        >
          <Link to="/simulator" className="btn btn--primary">
            Open Live Simulator
          </Link>
          <Link to="/dashboard" className="btn btn--secondary">
            Open Dashboard
          </Link>
          <Link to="/build-and-cost" className="btn btn--secondary">
            View BOM (~₹2,129)
          </Link>
        </div>
      </section>

      {/* Real Today vs Future Table */}
      <section className="panel">
        <h2>What is real today vs. simulated vs. future scope</h2>
        <div
          className="table-scroll"
          tabIndex={0}
          role="region"
          aria-label="Real today versus future scope"
        >
          <table className="data-table">
            <thead>
              <tr>
                <th scope="col">Component</th>
                <th scope="col">Real / Available Now</th>
                <th scope="col">Simulated / Future Scope</th>
              </tr>
            </thead>
            <tbody>
              {REAL_VS_FUTURE.map((row) => (
                <tr key={row.area}>
                  <td>
                    <strong>{row.area}</strong>
                  </td>
                  <td>{row.real}</td>
                  <td>{row.future}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
