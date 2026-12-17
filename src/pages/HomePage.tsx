import { Link } from 'react-router-dom';
import { Icon } from '../components/icons/Icon';
import { BRAND } from '../config/brand';
import './Pages.css';

export function HomePage() {
  return (
    <div className="container">
      {/* Asymmetric Editorial Hero */}
      <section className="hero-grid" aria-labelledby="home-hero-heading">
        <div>
          <div className="eyebrow">
            {BRAND.moduleName} · {BRAND.moduleTagline}
          </div>
          <h1 id="home-hero-heading">Detect drain blockages before stormwater floods the road.</h1>
          <p>
            Passive water-level sensors tell you water is rising, not why. JalRakshak combines
            multi-point chamber sensing with an Active Hydraulic Diagnostic Mechanism to separate
            heavy rainfall from clogged grates and blocked pipes.
          </p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--space-3)' }}>
            <Link to="/simulator" className="btn btn--primary">
              <span>Try the simulator</span>
              <Icon name="arrow-right" size={16} />
            </Link>
            <Link to="/how-it-works" className="btn btn--secondary">
              How it works
            </Link>
          </div>
        </div>

        {/* Static Annotated Drain Cross-Section SVG */}
        <figure className="panel" style={{ margin: 0 }}>
          <svg
            viewBox="0 0 600 290"
            style={{ width: '100%', height: 'auto', display: 'block' }}
            role="img"
            aria-label="Annotated cross-section of a roadside drain highlighting three failure points: 1. surface grate blockage, 2. underground pipe obstruction, and 3. downstream backwater or excess inflow."
          >
            {/* Road */}
            <rect x="0" y="48" width="600" height="32" fill="var(--color-drain-700)" />
            <line
              x1="16"
              y1="64"
              x2="584"
              y2="64"
              stroke="#F6F4EF"
              strokeWidth="2.5"
              strokeDasharray="14 10"
            />
            {/* Subsurface */}
            <rect
              x="0"
              y="80"
              width="600"
              height="210"
              fill="var(--color-surface-subtle)"
              opacity="0.7"
            />
            {/* Grate + Upstream */}
            <rect
              x="92"
              y="48"
              width="68"
              height="10"
              fill="var(--color-surface)"
              stroke="var(--color-ink)"
              strokeWidth="2"
            />
            <rect
              x="108"
              y="58"
              width="36"
              height="52"
              fill="var(--color-surface)"
              stroke="var(--color-navy)"
              strokeWidth="2"
            />
            <rect
              x="76"
              y="110"
              width="108"
              height="130"
              fill="var(--color-surface)"
              stroke="var(--color-navy)"
              strokeWidth="2"
            />
            <rect x="78" y="168" width="104" height="70" fill="var(--color-water)" opacity="0.65" />
            {/* Pipe */}
            <rect
              x="184"
              y="196"
              width="196"
              height="32"
              fill="var(--color-surface)"
              stroke="var(--color-navy)"
              strokeWidth="2"
            />
            <rect
              x="256"
              y="202"
              width="52"
              height="22"
              rx="3"
              fill="#8C5327"
              stroke="#542F14"
              strokeWidth="1.5"
            />
            {/* Downstream */}
            <rect
              x="380"
              y="110"
              width="108"
              height="130"
              fill="var(--color-surface)"
              stroke="var(--color-navy)"
              strokeWidth="2"
            />
            <rect x="382" y="204" width="104" height="34" fill="var(--color-water)" opacity="0.5" />
            <rect
              x="488"
              y="200"
              width="90"
              height="24"
              fill="var(--color-surface)"
              stroke="var(--color-navy)"
              strokeWidth="2"
            />

            {/* Callout 1: Grate */}
            <circle cx="126" cy="44" r="12" fill="var(--color-amber)" />
            <text
              x="122"
              y="48"
              fill="#FFFFFF"
              fontFamily="monospace"
              fontSize="12"
              fontWeight="700"
            >
              1
            </text>
            <text x="148" y="34" fill="var(--color-ink)" fontFamily="monospace" fontSize="11">
              1. Inlet / grate clogging
            </text>

            {/* Callout 2: Underground pipe */}
            <circle cx="282" cy="180" r="12" fill="var(--color-red)" />
            <text
              x="278"
              y="184"
              fill="#FFFFFF"
              fontFamily="monospace"
              fontSize="12"
              fontWeight="700"
            >
              2
            </text>
            <text x="210" y="156" fill="var(--color-ink)" fontFamily="monospace" fontSize="11">
              2. Pipe silt / plastic blockage
            </text>

            {/* Callout 3: Outfall / backwater */}
            <circle cx="520" cy="182" r="12" fill="var(--color-water)" />
            <text
              x="516"
              y="186"
              fill="#FFFFFF"
              fontFamily="monospace"
              fontSize="12"
              fontWeight="700"
            >
              3
            </text>
            <text x="415" y="100" fill="var(--color-ink)" fontFamily="monospace" fontSize="11">
              3. Backwater or excess rain
            </text>
          </svg>
          <figcaption
            style={{
              fontSize: 'var(--text-xs)',
              color: 'var(--color-ink-muted)',
              marginTop: 'var(--space-2)',
            }}
          >
            Schematic: three failure modes targeted by multi-point level sensing + 100 ml active
            hydraulic test pulse.
          </figcaption>
        </figure>
      </section>

      {/* BEFORE / AFTER Pair */}
      <section className="section-block" aria-labelledby="before-after-heading">
        <h2 id="before-after-heading">Why early active diagnosis matters</h2>
        <div className="two-col">
          <div className="panel" style={{ borderLeft: '4px solid var(--color-red)' }}>
            <div className="eyebrow" style={{ color: 'var(--color-red)' }}>
              Before — Reactive discovery
            </div>
            <h3>Blockages are found after water covers the street</h3>
            <p style={{ marginBottom: 0 }}>
              Surface silt, plastic bags, and underground obstructions accumulate invisibly between
              cleaning cycles. Municipal crews typically learn about a blocked drain only after
              residents report waterlogging on the road.
            </p>
          </div>
          <div className="panel" style={{ borderLeft: '4px solid var(--color-ok)' }}>
            <div className="eyebrow" style={{ color: 'var(--color-ok)' }}>
              After — Active hydraulic flagging
            </div>
            <h3>Suspected obstructions are flagged with fault location</h3>
            <p style={{ marginBottom: 0 }}>
              When upstream-downstream depth ratios drift—or a small 100 ml test pulse recovers
              slowly under safe clearance—the node raises a structured alert distinguishing grate
              clogging from downstream pipe blockage so crews inspect the right spot.
            </p>
          </div>
        </div>
      </section>

      {/* Three Situations That Look the Same */}
      <section className="section-block" aria-labelledby="three-situations-heading">
        <h2 id="three-situations-heading">Three situations that look the same to one sensor</h2>
        <p>
          A single depth sensor cannot separate rain intensity from physical obstruction. JalRakshak
          cross-checks roadside ponding, upstream/downstream chambers, and pulse recovery.
        </p>

        <div className="situation-row">
          <svg viewBox="0 0 180 90" width="180" height="90" aria-hidden="true">
            <rect
              x="10"
              y="20"
              width="50"
              height="60"
              fill="none"
              stroke="var(--color-navy)"
              strokeWidth="2"
            />
            <rect x="12" y="34" width="46" height="44" fill="var(--color-water)" opacity="0.7" />
            <rect
              x="60"
              y="56"
              width="50"
              height="16"
              fill="var(--color-water)"
              opacity="0.65"
              stroke="var(--color-navy)"
              strokeWidth="1.5"
            />
            <rect
              x="110"
              y="20"
              width="50"
              height="60"
              fill="none"
              stroke="var(--color-navy)"
              strokeWidth="2"
            />
            <rect x="112" y="38" width="46" height="40" fill="var(--color-water)" opacity="0.7" />
          </svg>
          <div>
            <h3>1. Heavy rainfall (clear drain)</h3>
            <p style={{ marginBottom: 0 }}>
              Both upstream and downstream chambers rise together, outlet discharge climbs near pipe
              capacity, and an AHDM pulse recovers rapidly. Action: monitor capacity; no desilting
              crew needed.
            </p>
          </div>
        </div>

        <div className="situation-row">
          <svg viewBox="0 0 180 90" width="180" height="90" aria-hidden="true">
            <rect x="10" y="16" width="60" height="8" fill="var(--color-water)" opacity="0.8" />
            <rect x="18" y="24" width="34" height="6" fill="#8C5327" />
            <rect
              x="10"
              y="30"
              width="50"
              height="50"
              fill="none"
              stroke="var(--color-navy)"
              strokeWidth="2"
            />
            <rect x="12" y="64" width="46" height="14" fill="var(--color-water)" opacity="0.5" />
            <rect
              x="110"
              y="30"
              width="50"
              height="50"
              fill="none"
              stroke="var(--color-navy)"
              strokeWidth="2"
            />
            <rect x="112" y="66" width="46" height="12" fill="var(--color-water)" opacity="0.5" />
          </svg>
          <div>
            <h3>2. Inlet / grate blockage</h3>
            <p style={{ marginBottom: 0 }}>
              Water ponds on the road surface (roadside probe wet) while the upstream chamber stays
              unnaturally low. Action: dispatch surface grate-clearing team.
            </p>
          </div>
        </div>

        <div className="situation-row">
          <svg viewBox="0 0 180 90" width="180" height="90" aria-hidden="true">
            <rect
              x="10"
              y="20"
              width="50"
              height="60"
              fill="none"
              stroke="var(--color-navy)"
              strokeWidth="2"
            />
            <rect x="12" y="30" width="46" height="48" fill="var(--color-water)" opacity="0.75" />
            <rect
              x="60"
              y="56"
              width="50"
              height="16"
              fill="none"
              stroke="var(--color-navy)"
              strokeWidth="1.5"
            />
            <rect x="74" y="58" width="22" height="12" fill="#8C5327" />
            <rect
              x="110"
              y="20"
              width="50"
              height="60"
              fill="none"
              stroke="var(--color-navy)"
              strokeWidth="2"
            />
            <rect x="112" y="66" width="46" height="12" fill="var(--color-water)" opacity="0.45" />
          </svg>
          <div>
            <h3>3. Underground / downstream blockage</h3>
            <p style={{ marginBottom: 0 }}>
              Upstream level builds high while downstream stays low, estimated discharge drops, and
              pulse recovery stalls. Action: flag subsurface pipe inspection.
            </p>
          </div>
        </div>

        {/* 3-Row Comparison Table */}
        <div
          className="panel table-scroll"
          tabIndex={0}
          role="region"
          aria-label="Comparison of three drainage failure situations"
          style={{ marginTop: 'var(--space-6)' }}
        >
          <table className="data-table">
            <thead>
              <tr>
                <th scope="col">Situation</th>
                <th scope="col">What sensors show</th>
                <th scope="col">What JalRakshak does</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>
                  <strong>Heavy rainfall</strong>
                </td>
                <td>Upstream high, downstream high, fast pulse recovery</td>
                <td>Classifies HIGH_INFLOW; avoids false blockage dispatch</td>
              </tr>
              <tr>
                <td>
                  <strong>Inlet / grate blockage</strong>
                </td>
                <td>Roadside probe wet, upstream chamber flat/low</td>
                <td>Raises HIGH risk SUSPECTED_BLOCKAGE (surface grate)</td>
              </tr>
              <tr>
                <td>
                  <strong>Underground blockage</strong>
                </td>
                <td>Upstream high, downstream low, slow pulse recovery</td>
                <td>Raises SUSPECTED_BLOCKAGE (subsurface pipe) or skips pulse if unsafe</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      {/* Honest Scope Boundary */}
      <section className="section-block" aria-labelledby="honest-scope-heading">
        <h2 id="honest-scope-heading">Project status: real, simulated, and next</h2>
        <div className="three-col">
          <div className="panel">
            <div className="eyebrow" style={{ color: 'var(--color-ok)' }}>
              Working today
            </div>
            <h3>Platform & physics simulator</h3>
            <p style={{ marginBottom: 0 }}>
              Design system, interactive 6-scenario hydraulic simulator, 7-step AHDM visualizer,
              explainable rule table, and vetted open-source reference catalogue.
            </p>
          </div>
          <div className="panel">
            <div className="eyebrow" style={{ color: 'var(--color-info)' }}>
              Simulated / uncalibrated
            </div>
            <h3>Telemetry & thresholds</h3>
            <p style={{ marginBottom: 0 }}>
              Simulator readouts use a mathematical orifice model and uncalibrated default
              thresholds until bench runs E01–E08 are recorded on physical hardware.
            </p>
          </div>
          <div className="panel">
            <div className="eyebrow" style={{ color: 'var(--color-amber-text)' }}>
              Next phases
            </div>
            <h3>Backend, ESP32 & field validation</h3>
            <p style={{ marginBottom: 0 }}>
              FastAPI ingestion & WebSockets, ESP32 C++ firmware with local safety interlocks, legal
              open-data layers, and physical bench experiments E01–E08.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
