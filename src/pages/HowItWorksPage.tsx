import { Link } from 'react-router-dom';
import { AHDM_STEPS } from '../simulator/scenarios';
import './Pages.css';

const OSI_LAYERS = [
  {
    layer: 'L7 · Application',
    role: 'React control-room UI, FastAPI REST endpoints, alert workflow, calibration tables.',
    failure: 'Invalid payloads, dashboard stale view, unauthorized actions.',
    mitigation: 'Pydantic validation, RBAC sessions, explicit STALE badge + data age.',
  },
  {
    layer: 'L6 · Presentation',
    role: 'UTF-8 JSON schema, cm / L/min units, NTP-synced ISO 8601 UTC timestamps, TLS.',
    failure: 'Clock skew or malformed unit strings causing false rate-of-rise.',
    mitigation: 'Boot NTP sync on ESP32; server rejects out-of-range or stale timestamps.',
  },
  {
    layer: 'L5 · Session',
    role: 'WebSocket live channel, per-device hashed API keys, heartbeat & reconnect loop.',
    failure: 'Silent drop or replay of old packets.',
    mitigation: 'Heartbeat timeout -> DEVICE_OFFLINE; sequence/timestamp replay checks.',
  },
  {
    layer: 'L4 · Transport',
    role: 'TCP for HTTP(S) and WebSocket instead of UDP.',
    failure: 'Dropped diagnostic state transitions under packet loss.',
    mitigation: 'TCP guarantees ordered, acknowledged delivery of safety/alert events.',
  },
  {
    layer: 'L3 · Network',
    role: 'IPv4 addressing on local Expo hotspot / Wi-Fi router or online gateway.',
    failure: 'Router DHCP change or temporary internet outage.',
    mitigation: 'ESP32 ring buffer queues readings offline and flushes on reconnect.',
  },
  {
    layer: 'L2 · Data Link',
    role: 'IEEE 802.11 Wi-Fi link between ESP32 and local AP.',
    failure: 'RF interference in crowded expo halls.',
    mitigation: 'Local safety rules execute on ESP32 independently of Wi-Fi link state.',
  },
  {
    layer: 'L1 · Physical',
    role: '3x HC-SR04 ultrasonics, ponding probe, SG90 servo, MOSFET pump, 5V->3.3V dividers.',
    failure: 'Echo 5V overvoltage, servo brownouts, multipath wall echoes, water splash.',
    mitigation:
      'Voltage dividers, separate/decoupled servo rail, sequential 60 ms triggers, median-of-5.',
  },
];

export function HowItWorksPage() {
  return (
    <div className="container">
      <div className="eyebrow">Architecture & Hydraulic Logic</div>
      <h1>How JalRakshak Works</h1>
      <p>
        From physical sensors in the roadside drain to explainable diagnosis on the municipal
        dashboard, every decision layer prioritizes local safety first.
      </p>

      <div className="hiw-layout" style={{ marginTop: 'var(--space-6)' }}>
        <aside className="hiw-index no-print" aria-label="Page sections">
          <h3 style={{ fontSize: 'var(--text-sm)' }}>On this page</h3>
          <ul>
            <li>
              <a href="#flowchart">1. End-to-end system flow</a>
            </li>
            <li>
              <a href="#ahdm-sequence">2. 7-step AHDM sequence</a>
            </li>
            <li>
              <a href="#state-machine">3. Diagnostic state machine</a>
            </li>
            <li>
              <a href="#osi-layers">4. OSI 7-layer mapping</a>
            </li>
          </ul>
          <div style={{ marginTop: 'var(--space-4)' }}>
            <Link to="/simulator" className="btn btn--primary" style={{ width: '100%' }}>
              Run simulator
            </Link>
          </div>
        </aside>

        <div className="hiw-content">
          {/* 1. End-to-End Flowchart SVG */}
          <section id="flowchart" className="panel">
            <h2>1. End-to-end sensor, diagnostic & hydraulic loop</h2>
            <p>
              Follows the physical test-bench loop: water-level and ponding sensors feed the ESP32
              for hydraulic analysis, branching into condition alerts and the recirculation loop.
            </p>
            <svg
              viewBox="0 0 780 390"
              style={{ width: '100%', height: 'auto', display: 'block' }}
              role="img"
              aria-label="System flowchart from sensors through ESP32 hydraulic analysis to live dashboard, LED and buzzer alerts, condition branches, servo diagnostic chamber, underground pipe, collection tank, and recirculation pump."
            >
              <defs>
                <marker
                  id="arrow"
                  viewBox="0 0 10 10"
                  refX="8"
                  refY="5"
                  markerWidth="6"
                  markerHeight="6"
                  orient="auto-start-reverse"
                >
                  <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--color-navy)" />
                </marker>
              </defs>

              {/* Top Electronic Chain */}
              <rect
                x="16"
                y="24"
                width="155"
                height="58"
                rx="4"
                fill="var(--color-surface-subtle)"
                stroke="var(--color-navy)"
                strokeWidth="2"
              />
              <text
                x="28"
                y="48"
                fontFamily="monospace"
                fontSize="11"
                fontWeight="600"
                fill="var(--color-navy)"
              >
                Sensors (3x HC-SR04
              </text>
              <text x="28" y="66" fontFamily="monospace" fontSize="11" fill="var(--color-ink)">
                + Ponding Probe)
              </text>

              <line
                x1="171"
                y1="53"
                x2="215"
                y2="53"
                stroke="var(--color-navy)"
                strokeWidth="2"
                markerEnd="url(#arrow)"
              />

              <rect
                x="217"
                y="24"
                width="125"
                height="58"
                rx="4"
                fill="var(--color-surface-subtle)"
                stroke="var(--color-teal)"
                strokeWidth="2"
              />
              <text
                x="234"
                y="48"
                fontFamily="monospace"
                fontSize="11"
                fontWeight="600"
                fill="var(--color-navy)"
              >
                ESP32 Edge MCU
              </text>
              <text
                x="234"
                y="66"
                fontFamily="monospace"
                fontSize="10"
                fill="var(--color-ink-muted)"
              >
                Safety rules + filter
              </text>

              <line
                x1="342"
                y1="53"
                x2="386"
                y2="53"
                stroke="var(--color-navy)"
                strokeWidth="2"
                markerEnd="url(#arrow)"
              />

              <rect
                x="388"
                y="24"
                width="168"
                height="58"
                rx="4"
                fill="var(--color-surface-subtle)"
                stroke="var(--color-navy)"
                strokeWidth="2"
              />
              <text
                x="404"
                y="48"
                fontFamily="monospace"
                fontSize="11"
                fontWeight="600"
                fill="var(--color-navy)"
              >
                Hydraulic Analysis
              </text>
              <text
                x="404"
                y="66"
                fontFamily="monospace"
                fontSize="10"
                fill="var(--color-ink-muted)"
              >
                Rules + AHDM pulse
              </text>

              <line
                x1="556"
                y1="53"
                x2="600"
                y2="53"
                stroke="var(--color-navy)"
                strokeWidth="2"
                markerEnd="url(#arrow)"
              />

              <rect
                x="602"
                y="18"
                width="162"
                height="70"
                rx="4"
                fill="var(--color-info-bg)"
                stroke="var(--color-info)"
                strokeWidth="2"
              />
              <text
                x="616"
                y="42"
                fontFamily="monospace"
                fontSize="11"
                fontWeight="600"
                fill="var(--color-navy)"
              >
                Live Dashboard
              </text>
              <text x="616" y="58" fontFamily="monospace" fontSize="10" fill="var(--color-ink)">
                Drain Condition +
              </text>
              <text x="616" y="74" fontFamily="monospace" fontSize="10" fill="var(--color-ink)">
                LED + Buzzer Alerts
              </text>

              {/* Condition Branches */}
              <line
                x1="472"
                y1="82"
                x2="472"
                y2="128"
                stroke="var(--color-navy)"
                strokeWidth="2"
                markerEnd="url(#arrow)"
              />

              <rect
                x="46"
                y="130"
                width="172"
                height="52"
                rx="4"
                fill="var(--color-ok-bg)"
                stroke="var(--color-ok)"
                strokeWidth="1.8"
              />
              <text
                x="60"
                y="152"
                fontFamily="monospace"
                fontSize="11"
                fontWeight="600"
                fill="var(--color-ok)"
              >
                NORMAL
              </text>
              <text x="60" y="170" fontFamily="monospace" fontSize="10" fill="var(--color-ink)">
                Fast recovery, low Δh
              </text>

              <rect
                x="260"
                y="130"
                width="230"
                height="52"
                rx="4"
                fill="var(--color-amber-bg)"
                stroke="var(--color-amber)"
                strokeWidth="1.8"
              />
              <text
                x="274"
                y="152"
                fontFamily="monospace"
                fontSize="11"
                fontWeight="600"
                fill="var(--color-amber-text)"
              >
                SUSPECTED BLOCKAGE
              </text>
              <text x="274" y="170" fontFamily="monospace" fontSize="10" fill="var(--color-ink)">
                Triggers Servo 100 ml Chamber
              </text>

              <rect
                x="530"
                y="130"
                width="228"
                height="52"
                rx="4"
                fill="var(--color-info-bg)"
                stroke="var(--color-info)"
                strokeWidth="1.8"
              />
              <text
                x="544"
                y="152"
                fontFamily="monospace"
                fontSize="11"
                fontWeight="600"
                fill="var(--color-info)"
              >
                HIGH INFLOW (HEAVY RAIN)
              </text>
              <text x="544" y="170" fontFamily="monospace" fontSize="10" fill="var(--color-ink)">
                Both high, discharge normal
              </text>

              <line
                x1="472"
                y1="106"
                x2="132"
                y2="106"
                stroke="var(--color-navy)"
                strokeWidth="1.5"
              />
              <line
                x1="132"
                y1="106"
                x2="132"
                y2="130"
                stroke="var(--color-navy)"
                strokeWidth="1.5"
                markerEnd="url(#arrow)"
              />
              <line
                x1="472"
                y1="106"
                x2="644"
                y2="106"
                stroke="var(--color-navy)"
                strokeWidth="1.5"
              />
              <line
                x1="644"
                y1="106"
                x2="644"
                y2="130"
                stroke="var(--color-navy)"
                strokeWidth="1.5"
                markerEnd="url(#arrow)"
              />

              {/* Hydraulic Recirculation Loop */}
              <rect
                x="46"
                y="250"
                width="168"
                height="58"
                rx="4"
                fill="var(--color-water-soft)"
                stroke="var(--color-water)"
                strokeWidth="2"
              />
              <text
                x="60"
                y="274"
                fontFamily="monospace"
                fontSize="11"
                fontWeight="600"
                fill="var(--color-navy)"
              >
                Roadside Grate Inlet
              </text>
              <text x="60" y="292" fontFamily="monospace" fontSize="10" fill="var(--color-ink)">
                Simulated Rainfall Input
              </text>

              <line
                x1="214"
                y1="279"
                x2="262"
                y2="279"
                stroke="var(--color-navy)"
                strokeWidth="2"
                markerEnd="url(#arrow)"
              />

              <rect
                x="264"
                y="250"
                width="208"
                height="58"
                rx="4"
                fill="var(--color-surface)"
                stroke="var(--color-navy)"
                strokeWidth="2"
              />
              <text
                x="278"
                y="274"
                fontFamily="monospace"
                fontSize="11"
                fontWeight="600"
                fill="var(--color-navy)"
              >
                Upstream -&gt; Pipe -&gt; Downstream
              </text>
              <text
                x="278"
                y="292"
                fontFamily="monospace"
                fontSize="10"
                fill="var(--color-ink-muted)"
              >
                Removable obstruction test zone
              </text>

              {/* Servo pulse arrow into Upstream/Pipe */}
              <line
                x1="368"
                y1="182"
                x2="368"
                y2="248"
                stroke="var(--color-teal)"
                strokeWidth="2"
                strokeDasharray="4 3"
                markerEnd="url(#arrow)"
              />

              <line
                x1="472"
                y1="279"
                x2="524"
                y2="279"
                stroke="var(--color-navy)"
                strokeWidth="2"
                markerEnd="url(#arrow)"
              />

              <rect
                x="526"
                y="250"
                width="232"
                height="58"
                rx="4"
                fill="var(--color-water-soft)"
                stroke="var(--color-water)"
                strokeWidth="2"
              />
              <text
                x="540"
                y="274"
                fontFamily="monospace"
                fontSize="11"
                fontWeight="600"
                fill="var(--color-navy)"
              >
                Outlet &amp; Collection Tank
              </text>
              <text x="540" y="292" fontFamily="monospace" fontSize="10" fill="var(--color-ink)">
                Tank dh/dt estimates Q_out
              </text>

              {/* Recirculation pump return path */}
              <path
                d="M642 308 L642 356 L130 356 L130 310"
                fill="none"
                stroke="var(--color-teal)"
                strokeWidth="2"
                markerEnd="url(#arrow)"
              />
              <rect
                x="290"
                y="340"
                width="212"
                height="28"
                rx="3"
                fill="var(--color-surface)"
                stroke="var(--color-teal)"
                strokeWidth="1.5"
              />
              <text
                x="304"
                y="358"
                fontFamily="monospace"
                fontSize="11"
                fontWeight="600"
                fill="var(--color-teal-text)"
              >
                Recirculation Pump (MOSFET)
              </text>
            </svg>
          </section>

          {/* 2. AHDM 7 Steps */}
          <section id="ahdm-sequence" className="panel">
            <h2>2. Active Hydraulic Diagnostic Mechanism (7 steps)</h2>
            <p>
              Instead of relying on passive depth alone, the node performs a controlled 100 ml fluid
              excitation whenever upstream depth is safely below the overflow crest.
            </p>
            <ol style={{ margin: 0, paddingLeft: '1.25rem' }}>
              {AHDM_STEPS.map((s) => (
                <li key={s.id} style={{ marginBottom: 'var(--space-2)' }}>
                  <strong>{s.label}</strong> (<code className="mono">{s.code}</code>): {s.detail}
                </li>
              ))}
            </ol>
          </section>

          {/* 3. State Machine */}
          <section id="state-machine" className="panel">
            <h2>3. Diagnostic state machine</h2>
            <p>
              Safety checks run locally on the ESP32 before any actuator moves. Conflicting signals
              route to <code>INCONCLUSIVE</code>; bad ultrasonic frames route to{' '}
              <code>SENSOR_FAULT</code>.
            </p>
            <div
              className="mono"
              style={{
                padding: 'var(--space-4)',
                background: 'var(--color-paper)',
                border: '1px solid var(--color-border)',
                borderRadius: 'var(--radius-sm)',
                fontSize: 'var(--text-xs)',
                overflowX: 'auto',
              }}
            >
              IDLE_NORMAL -&gt; WATCH -&gt; SAFETY_CHECK --(clearance OK)--&gt; TEST_PULSE -&gt;
              MEASURE -&gt; CLASSIFY -&gt; ALERT -&gt; RECOVERY -&gt; IDLE_NORMAL
              <br />
              SAFETY_CHECK --(clearance unsafe)--&gt; HIGH_RISK_ALERT (pulse skipped)
              <br />
              ANY_STATE --(stuck / NaN / out-of-range)--&gt; SENSOR_FAULT | --(heartbeat
              timeout)--&gt; DEVICE_OFFLINE
            </div>
          </section>

          {/* 4. OSI 7-Layer Mapping */}
          <section id="osi-layers" className="panel">
            <h2>4. OSI 7-layer network & failure analysis</h2>
            <ul className="osi-list">
              {OSI_LAYERS.map((item) => (
                <li key={item.layer} className="osi-item">
                  <div className="mono" style={{ fontWeight: 600, fontSize: 'var(--text-xs)' }}>
                    {item.layer}
                  </div>
                  <div style={{ fontSize: 'var(--text-sm)' }}>
                    <strong>Role:</strong> {item.role}
                  </div>
                  <div style={{ fontSize: 'var(--text-sm)' }}>
                    <strong>Failure / Mitigation:</strong> {item.failure} {item.mitigation}
                  </div>
                </li>
              ))}
            </ul>
          </section>
        </div>
      </div>
    </div>
  );
}
