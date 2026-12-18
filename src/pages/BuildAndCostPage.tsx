import { PrototypePhotoPlaceholder } from '../components/MediaFigures';
import { Icon } from '../components/icons/Icon';

interface BomRow {
  item: string;
  spec: string;
  costInr: number;
  tag: 'Real retail listing' | 'Estimate';
}

const BOM_ROWS: BomRow[] = [
  {
    item: 'ESP32 DevKit v1',
    spec: 'Wi-Fi MCU (3.3 V logic)',
    costInr: 399,
    tag: 'Real retail listing',
  },
  {
    item: '3x HC-SR04 ultrasonic sensors',
    spec: 'Upstream, downstream, collection tank',
    costInr: 240,
    tag: 'Estimate',
  },
  {
    item: 'SG90 micro servo',
    spec: '100 ml diagnostic flap actuator',
    costInr: 120,
    tag: 'Estimate',
  },
  {
    item: 'Mini DC submersible pump',
    spec: 'Recirculation / simulated rainfall',
    costInr: 150,
    tag: 'Estimate',
  },
  {
    item: 'Breadboard + jumper wires',
    spec: 'Prototyping interconnects + dividers',
    costInr: 120,
    tag: 'Estimate',
  },
  {
    item: '5 V supply + USB cable',
    spec: 'Low-voltage power + servo rail',
    costInr: 180,
    tag: 'Estimate',
  },
  {
    item: 'Transparent acrylic chambers',
    spec: 'Upstream + downstream (10x10x15 cm)',
    costInr: 250,
    tag: 'Estimate',
  },
  {
    item: 'PVC pipe + flexible tubing',
    spec: '32-40 mm ID underground pipe (50-60 cm)',
    costInr: 150,
    tag: 'Estimate',
  },
  {
    item: 'Acrylic flap + servo mount',
    spec: '100-200 ml test-pulse reservoir',
    costInr: 120,
    tag: 'Estimate',
  },
  {
    item: 'Foam board city base',
    spec: '90 x 45 cm base + 70 x 20 cm road',
    costInr: 150,
    tag: 'Estimate',
  },
  {
    item: 'LEDs, buzzer, resistors, MOSFET, diode',
    spec: 'Alerts + 5V->3.3V dividers + pump driver',
    costInr: 100,
    tag: 'Estimate',
  },
  {
    item: 'Sealant, glue, fasteners',
    spec: 'Waterproofing & cable routing',
    costInr: 150,
    tag: 'Estimate',
  },
];

const TOTAL_BOM = BOM_ROWS.reduce((acc, r) => acc + r.costInr, 0);

export function BuildAndCostPage() {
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
          <div className="eyebrow">Hardware & Fabrication</div>
          <h1 style={{ marginBottom: 0 }}>Build Guide & Prototype Cost</h1>
        </div>
        <button
          type="button"
          className="btn btn--secondary no-print"
          onClick={() => window.print()}
        >
          Print build guide
        </button>
      </div>

      <p>
        Transparent benchtop Bill of Materials (BOM) in INR. Only the ESP32 unit price comes from a
        checked retail listing; every other line item is a <strong>budget estimate</strong>.
      </p>

      {/* Budget Tiers */}
      <div className="two-col" style={{ marginBottom: 'var(--space-6)' }}>
        <div className="panel">
          <div className="eyebrow">Minimum working prototype (Estimate)</div>
          <h2 className="mono">₹900 – ₹1,200</h2>
          <p style={{ marginBottom: 0 }}>
            Bare electronics, plastic bottle/container chambers, gravity feed without foam-board
            city dressing.
          </p>
        </div>
        <div className="panel" style={{ borderLeft: '4px solid var(--color-teal)' }}>
          <div className="eyebrow">Recommended expo rig (Estimate)</div>
          <h2 className="mono">₹2,000 – ₹2,500 (₹{TOTAL_BOM.toLocaleString('en-IN')})</h2>
          <p style={{ marginBottom: 0 }}>
            Full 90 × 45 cm transparent demonstration city, recirculation pump, and dedicated
            100–200 ml AHDM chamber.
          </p>
        </div>
      </div>

      {/* BOM Table */}
      <section className="panel" style={{ marginBottom: 'var(--space-6)' }}>
        <h2>Prototype Bill of Materials (Benchtop Rig)</h2>
        <div className="table-scroll" tabIndex={0} role="region" aria-label="Prototype BOM table">
          <table className="data-table">
            <thead>
              <tr>
                <th scope="col">Component</th>
                <th scope="col">Specification</th>
                <th scope="col">Cost (INR)</th>
                <th scope="col">Source basis</th>
              </tr>
            </thead>
            <tbody>
              {BOM_ROWS.map((row) => (
                <tr key={row.item}>
                  <td>
                    <strong>{row.item}</strong>
                  </td>
                  <td>{row.spec}</td>
                  <td className="mono">₹{row.costInr}</td>
                  <td>
                    <span
                      className={`badge ${row.tag === 'Real retail listing' ? 'badge--ok' : 'badge--amber'}`}
                    >
                      {row.tag}
                    </span>
                  </td>
                </tr>
              ))}
              <tr>
                <td>
                  <strong>Optional roadside ponding float/probe</strong>
                </td>
                <td>Sealed reed float switch or pulsed GPIO probe (Section 1.4 i)</td>
                <td className="mono">₹45</td>
                <td>
                  <span className="badge badge--amber">Estimate (recommended)</span>
                </td>
              </tr>
              <tr>
                <td colSpan={2}>
                  <strong>Base benchtop total (excluding optional probe)</strong>
                </td>
                <td className="mono">
                  <strong>₹{TOTAL_BOM.toLocaleString('en-IN')}</strong>
                </td>
                <td className="mono">~₹2,129</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      {/* Dimensioned Rig + Expo Table Diagrams */}
      <div className="two-col" style={{ marginBottom: 'var(--space-6)' }}>
        <section className="panel">
          <h2>City Rig Dimensions (90 × 45 cm)</h2>
          <svg
            viewBox="0 0 440 250"
            style={{ width: '100%', height: 'auto', display: 'block' }}
            role="img"
            aria-label="Dimensioned drawing of the 90 by 45 cm model rig with 70 by 20 cm road, 10 by 10 by 15 cm chambers, 36 mm pipe, and 3 to 5 litre reservoir."
          >
            <rect
              x="20"
              y="20"
              width="400"
              height="200"
              fill="var(--color-paper)"
              stroke="var(--color-navy)"
              strokeWidth="2"
            />
            <rect x="36" y="36" width="280" height="62" fill="var(--color-drain-700)" />
            <text x="48" y="64" fill="#FFFFFF" fontFamily="monospace" fontSize="11">
              Road Strip: 70 x 20 cm + Grate
            </text>
            <rect
              x="64"
              y="120"
              width="60"
              height="60"
              fill="var(--color-water-soft)"
              stroke="var(--color-navy)"
              strokeWidth="2"
            />
            <text x="42" y="196" fill="var(--color-ink)" fontFamily="monospace" fontSize="10">
              Up: 10x10x15 cm
            </text>
            <rect
              x="124"
              y="142"
              width="110"
              height="18"
              fill="var(--color-surface)"
              stroke="var(--color-navy)"
              strokeWidth="1.5"
            />
            <text x="126" y="135" fill="var(--color-ink)" fontFamily="monospace" fontSize="10">
              32-40 mm, 50-60 cm
            </text>
            <rect
              x="234"
              y="120"
              width="60"
              height="60"
              fill="var(--color-water-soft)"
              stroke="var(--color-navy)"
              strokeWidth="2"
            />
            <text x="220" y="196" fill="var(--color-ink)" fontFamily="monospace" fontSize="10">
              Dn: 10x10x15 cm
            </text>
            <rect
              x="320"
              y="106"
              width="84"
              height="90"
              fill="var(--color-surface)"
              stroke="var(--color-teal)"
              strokeWidth="2"
            />
            <text x="328" y="148" fill="var(--color-ink)" fontFamily="monospace" fontSize="10">
              Tank 3-5 L
            </text>
            <text x="328" y="164" fill="var(--color-ink)" fontFamily="monospace" fontSize="10">
              + Pump
            </text>
            <text
              x="150"
              y="238"
              fill="var(--color-navy)"
              fontFamily="monospace"
              fontSize="11"
              fontWeight="600"
            >
              Base Footprint: 90 x 45 cm
            </text>
          </svg>
        </section>

        <section className="panel">
          <h2>Expo Table Layout (150 × 75 cm)</h2>
          <svg
            viewBox="0 0 440 250"
            style={{ width: '100%', height: 'auto', display: 'block' }}
            role="img"
            aria-label="Exhibition table layout 150 by 75 cm with JALRAKSHAK Detect before disaster header board, city model on the left, and live dashboard laptop on the right."
          >
            <rect
              x="20"
              y="34"
              width="400"
              height="190"
              fill="var(--color-paper)"
              stroke="var(--color-navy)"
              strokeWidth="2"
            />
            <rect x="60" y="10" width="320" height="24" fill="var(--color-navy)" rx="2" />
            <text
              x="90"
              y="26"
              fill="#FFFFFF"
              fontFamily="monospace"
              fontSize="11"
              fontWeight="700"
            >
              JALRAKSHAK — Detect before disaster
            </text>
            <rect
              x="36"
              y="54"
              width="210"
              height="146"
              fill="var(--color-water-soft)"
              stroke="var(--color-teal)"
              strokeWidth="2"
            />
            <text
              x="58"
              y="122"
              fill="var(--color-navy)"
              fontFamily="monospace"
              fontSize="11"
              fontWeight="600"
            >
              Working City Rig
            </text>
            <text x="78" y="140" fill="var(--color-ink-muted)" fontFamily="monospace" fontSize="10">
              (90 x 45 cm)
            </text>
            <rect
              x="266"
              y="64"
              width="136"
              height="96"
              fill="var(--color-surface)"
              stroke="var(--color-navy)"
              strokeWidth="2"
            />
            <text
              x="278"
              y="110"
              fill="var(--color-navy)"
              fontFamily="monospace"
              fontSize="11"
              fontWeight="600"
            >
              Laptop Dashboard
            </text>
            <text
              x="278"
              y="128"
              fill="var(--color-ink-muted)"
              fontFamily="monospace"
              fontSize="10"
            >
              Live + Simulator
            </text>
            <rect
              x="266"
              y="172"
              width="136"
              height="28"
              fill="var(--color-amber-bg)"
              stroke="var(--color-amber)"
              strokeWidth="1.5"
            />
            <text
              x="274"
              y="190"
              fill="var(--color-amber-text)"
              fontFamily="monospace"
              fontSize="10"
            >
              5V PSU + Cutoff Switch
            </text>
          </svg>
        </section>
      </div>

      <section style={{ marginBottom: 'var(--space-6)' }}>
        <PrototypePhotoPlaceholder
          title="Assembled 90 × 45 cm Expo Rig & Waterproof Electronics Bay"
          description="Reserved for photographs of our soldered ESP32 Echo voltage dividers, SG90 100 ml test flap, recirculation pump toggle cutoff, and transparent chambers."
        />
      </section>

      {/* Electronics & Water Safety Precautions */}
      <section className="panel" style={{ borderLeft: '4px solid var(--color-red)' }}>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 'var(--space-2)',
            marginBottom: 'var(--space-2)',
          }}
        >
          <Icon name="alert" size={20} />
          <h2 style={{ marginBottom: 0 }}>Mandatory Electronics & Hydraulic Safety Rules</h2>
        </div>
        <ul style={{ marginBottom: 0 }}>
          <li>
            <strong>5 V -&gt; 3.3 V Echo dividers:</strong> HC-SR04 Echo pins output 5 V; use 1 kΩ /
            2 kΩ resistor dividers on all 3 Echo lines to protect ESP32 GPIO inputs.
          </li>
          <li>
            <strong>Separate / decoupled servo rail:</strong> SG90 stall spikes (&gt; 500 mA) can
            brown out the ESP32. Feed the servo from a 5 V supply with a 470–1000 µF capacitor and
            shared common ground.
          </li>
          <li>
            <strong>MOSFET + flyback diode + physical cutoff:</strong> Drive the DC pump through a
            logic-level N-MOSFET with a 1N4007 flyback diode and a series manual toggle cutoff
            switch within arm&apos;s reach.
          </li>
          <li>
            <strong>HC-SR04 mounting & timing:</strong> Mount ≥ 4 cm above the 15 cm overflow crest
            (2 cm dead zone), trigger sequentially with ≥ 60 ms spacing to prevent crosstalk, and
            use median-of-5 outlier rejection.
          </li>
          <li>
            <strong>Water isolation:</strong> Run low-voltage DC only (never mains AC near water),
            mount electronics above the water plane, and provide an overflow return path into the
            reservoir.
          </li>
        </ul>
      </section>
    </div>
  );
}
