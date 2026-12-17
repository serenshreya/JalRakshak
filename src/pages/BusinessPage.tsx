import './Pages.css';

export function BusinessPage() {
  return (
    <div className="container">
      <div className="eyebrow">Deployment Viability & Public Impact</div>
      <h1>Business Model & Impact</h1>
      <p>
        All commercial pricing and unit-economics figures below are explicitly labelled{' '}
        <strong>ASSUMPTION</strong>. No market size, customer contract, or revenue numbers are
        invented.
      </p>

      {/* Target Customers */}
      <section className="panel" style={{ marginBottom: 'var(--space-6)' }}>
        <h2>Target Customers & Use Cases</h2>
        <ul>
          <li>
            <strong>Municipal Corporations (ULBs) & Smart City SPVs:</strong> Hotspot monitoring at
            chronic waterlogging junctions (e.g., eastern Vadodara feeder drains).
          </li>
          <li>
            <strong>Industrial Estates (GIDC) & Logistics Parks:</strong> Preventing yard flooding
            and isolating clogged internal stormwater culverts.
          </li>
          <li>
            <strong>University & Hospital Campuses:</strong> Protecting basement infrastructure and
            pedestrian access during peak monsoon spells.
          </li>
        </ul>
      </section>

      {/* Pricing Assumptions & Field Requirements */}
      <div className="two-col" style={{ marginBottom: 'var(--space-6)' }}>
        <section className="panel">
          <div className="eyebrow">Unit Economics (Explicit Assumptions)</div>
          <h2>Pilot Pricing Structure</h2>
          <ul style={{ marginBottom: 0 }}>
            <li>
              <strong>Benchtop demo rig:</strong> ~₹2,129 (budget estimate, non-waterproof).
            </li>
            <li>
              <strong>Ruggedized municipal pilot node:</strong>{' '}
              <span className="badge badge--amber">ASSUMPTION</span> ₹12,000–₹25,000/node (IP67/IP68
              sensor, industrial enclosure, solar/battery, LoRaWAN/NB-IoT, installation).
            </li>
            <li>
              <strong>Monitoring & alert dashboard SaaS:</strong>{' '}
              <span className="badge badge--amber">ASSUMPTION</span> Annual per-node maintenance &
              telemetry tier after pilot validation.
            </li>
          </ul>
        </section>

        <section className="panel">
          <div className="eyebrow">Engineering Reality Check</div>
          <h2>Requirements for Real Municipal Deployment</h2>
          <ul style={{ marginBottom: 0 }}>
            <li>
              Replace hobby HC-SR04 + SG90 with IP67/IP68 sensors and debris-tolerant actuators.
            </li>
            <li>Site-specific hydraulic calibration for each manhole cross-section.</li>
            <li>Vandal-resistant mounting and field maintenance crew integration.</li>
          </ul>
        </section>
      </div>

      {/* SWOT */}
      <section className="panel" style={{ marginBottom: 'var(--space-6)' }}>
        <h2>SWOT Analysis</h2>
        <div className="two-col">
          <div>
            <h3>Strengths</h3>
            <ul>
              <li>Distinguishes rain surge vs. grate clog vs. underground blockage.</li>
              <li>Fail-safe local ESP32 clearance checks + offline buffer.</li>
            </ul>
            <h3>Weaknesses</h3>
            <ul>
              <li>Accuracy not yet measured on physical bench trials (E01–E08).</li>
              <li>Moving diagnostic flap needs debris-proofing for field sewers.</li>
            </ul>
          </div>
          <div>
            <h3>Opportunities</h3>
            <ul>
              <li>Smart Cities Mission & pre-monsoon ULB desilting digitization.</li>
              <li>Integration with municipal GIS & citizen grievance portals.</li>
            </ul>
            <h3>Threats</h3>
            <ul>
              <li>Existing passive ultrasonic/radar vendors and prior patents.</li>
              <li>Harsh monsoon corrosion, silting, and public procurement cycles.</li>
            </ul>
          </div>
        </div>
      </section>

      {/* UN SDGs */}
      <section className="panel">
        <h2>UN Sustainable Development Goals Alignment</h2>
        <p style={{ marginBottom: 0 }}>
          JalRakshak aligns qualitatively with <strong>SDG 6</strong> (Clean Water & Sanitation —
          reducing sewage/stormwater overflow contamination), <strong>SDG 11</strong> (Sustainable
          Cities & Communities — urban waterlogging resilience), and <strong>SDG 13</strong>{' '}
          (Climate Action — adapting municipal drainage maintenance to intense rainfall spells). No
          projected impact percentages are fabricated.
        </p>
      </section>
    </div>
  );
}
