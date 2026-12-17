import { CHAMBER_MAX_DEPTH_CM, OVERFLOW_CREST_CM, SCENARIOS } from '../simulator/scenarios';
import type { SimulatorState } from '../simulator/types';

export function SimulatorScene({ state }: { state: SimulatorState }) {
  const spec = SCENARIOS[state.scenarioId];

  // Chamber box geometry inside SVG: y=140 (top 15 cm) to y=320 (bottom 0 cm), height = 180 px
  const chamberTopY = 140;
  const chamberHeight = 180;
  const chamberBottomY = chamberTopY + chamberHeight;

  const upRatio = Math.max(0.03, Math.min(1, state.upstreamCm / CHAMBER_MAX_DEPTH_CM));
  const downRatio = Math.max(0.03, Math.min(1, state.downstreamCm / CHAMBER_MAX_DEPTH_CM));
  const upWaterH = upRatio * chamberHeight;
  const downWaterH = downRatio * chamberHeight;
  const overflowLineY = chamberBottomY - (OVERFLOW_CREST_CM / CHAMBER_MAX_DEPTH_CM) * chamberHeight;

  // Debris blocks inside connecting pipe (x=280..520, y=262..302)
  const debrisCount = Math.round(spec.pipeBlockage * 7);
  const debrisBlocks = [
    { x: 320, y: 274, w: 30, h: 24 },
    { x: 356, y: 268, w: 32, h: 30 },
    { x: 392, y: 278, w: 28, h: 20 },
    { x: 424, y: 266, w: 34, h: 32 },
    { x: 462, y: 273, w: 30, h: 25 },
    { x: 340, y: 264, w: 38, h: 16 },
    { x: 405, y: 264, w: 42, h: 18 },
  ].slice(0, debrisCount);

  const hasRain = spec.rainInflowLpm > 0.2;
  const pipeWaterOpacity = Math.max(0.25, 1 - spec.pipeBlockage * 0.7);

  return (
    <figure className="sim-figure">
      <svg
        viewBox="0 0 820 410"
        className="sim-svg"
        role="img"
        aria-label={`Cross-section schematic of JalRakshak drainage rig under ${spec.name}. Upstream depth ${state.upstreamCm.toFixed(1)} cm, downstream depth ${state.downstreamCm.toFixed(1)} cm, road ponding probe ${state.roadWet ? 'wet' : 'dry'}.`}
      >
        <defs>
          <pattern id="soil-hatch" width="12" height="12" patternUnits="userSpaceOnUse">
            <path d="M0 12L12 0" stroke="var(--color-border)" strokeWidth="1" opacity="0.45" />
          </pattern>
        </defs>

        {/* Subsurface soil background */}
        <rect x="0" y="96" width="820" height="314" fill="url(#soil-hatch)" />
        <rect
          x="0"
          y="96"
          width="820"
          height="314"
          fill="var(--color-surface-subtle)"
          opacity="0.55"
        />

        {/* Road strip & dashed center line */}
        <rect x="0" y="56" width="820" height="40" fill="var(--color-drain-700)" />
        <line
          x1="20"
          y1="76"
          x2="800"
          y2="76"
          stroke="#F6F4EF"
          strokeWidth="3"
          strokeDasharray="18 14"
        />

        {/* Roadside ponding water film if grate clogged */}
        {state.roadWet && (
          <g>
            <rect
              x="76"
              y="48"
              width="210"
              height="10"
              rx="2"
              fill="var(--color-water)"
              opacity="0.85"
            />
            <text x="80" y="40" className="sim-label sim-label--alert">
              ROAD PONDING (PROBE WET)
            </text>
          </g>
        )}

        {/* Rain droplets above grate */}
        {hasRain && (
          <g className="sim-rain" fill="var(--color-water)">
            <circle cx="152" cy="24" r="3" />
            <circle cx="172" cy="14" r="3" />
            <circle cx="192" cy="28" r="3" />
            <circle cx="212" cy="18" r="3" />
            <circle cx="164" cy="40" r="2.5" />
            <circle cx="202" cy="42" r="2.5" />
          </g>
        )}

        {/* Roadside grate & inlet shaft */}
        <rect
          x="142"
          y="56"
          width="80"
          height="12"
          fill="var(--color-surface)"
          stroke="var(--color-ink)"
          strokeWidth="2"
        />
        <line x1="158" y1="56" x2="158" y2="68" stroke="var(--color-ink)" strokeWidth="2" />
        <line x1="174" y1="56" x2="174" y2="68" stroke="var(--color-ink)" strokeWidth="2" />
        <line x1="190" y1="56" x2="190" y2="68" stroke="var(--color-ink)" strokeWidth="2" />
        <line x1="206" y1="56" x2="206" y2="68" stroke="var(--color-ink)" strokeWidth="2" />
        {spec.grateClogging > 0.4 && (
          <rect
            x="140"
            y="50"
            width="84"
            height="8"
            rx="2"
            fill="#8C5327"
            stroke="#542F14"
            strokeWidth="1.5"
          />
        )}
        <rect
          x="162"
          y="68"
          width="40"
          height="74"
          fill="var(--color-surface)"
          stroke="var(--color-drain-700)"
          strokeWidth="2"
        />

        {/* Roadside ponding probe callout */}
        <line x1="126" y1="54" x2="126" y2="30" stroke="var(--color-ink)" strokeWidth="1.5" />
        <circle
          cx="126"
          cy="54"
          r="4"
          fill={state.roadWet ? 'var(--color-amber)' : 'var(--color-drain-300)'}
        />
        <text x="18" y="24" className="sim-label">
          ROADSIDE PROBE: {state.roadWet ? 'WET' : 'DRY'}
        </text>

        {/* Servo-controlled 100 ml diagnostic test chamber above upstream */}
        <g>
          <rect
            x="230"
            y="96"
            width="56"
            height="34"
            fill="var(--color-surface)"
            stroke="var(--color-teal)"
            strokeWidth="2"
          />
          <rect x="234" y="108" width="48" height="18" fill="var(--color-water)" opacity="0.55" />
          {/* Hinged flap */}
          <line
            x1="238"
            y1="130"
            x2={state.pulseActive ? '252' : '278'}
            y2={state.pulseActive ? '148' : '130'}
            stroke="var(--color-teal)"
            strokeWidth="4"
            strokeLinecap="round"
            className="sim-flap"
          />
          {state.pulseActive && (
            <rect x="250" y="134" width="14" height="38" fill="var(--color-water)" opacity="0.75" />
          )}
          <text x="292" y="114" className="sim-label">
            AHDM SERVO + 100 ml CHAMBER
          </text>
          <text x="292" y="128" className="sim-sublabel">
            {state.pulseActive
              ? 'FLAP OPEN — PULSE INJECTED'
              : state.safetySkipped
                ? 'LOCKED BY OVERFLOW SAFETY GATE'
                : 'READY (FLAP CLOSED)'}
          </text>
        </g>

        {/* UPSTREAM CHAMBER (10 x 10 x 15 cm) */}
        <g>
          <rect
            x="140"
            y={chamberTopY}
            width="140"
            height={chamberHeight}
            fill="var(--color-surface)"
            stroke="var(--color-navy)"
            strokeWidth="2.5"
          />
          <rect
            x="142"
            y={chamberBottomY - upWaterH}
            width="136"
            height={upWaterH}
            fill="var(--color-water)"
            opacity="0.72"
            className="sim-water-fill"
          />
          {/* Overflow crest marker */}
          <line
            x1="140"
            y1={overflowLineY}
            x2="280"
            y2={overflowLineY}
            stroke="var(--color-red)"
            strokeWidth="1.5"
            strokeDasharray="5 4"
          />
          <text x="218" y={overflowLineY - 5} className="sim-sublabel" fill="var(--color-red)">
            Crest {OVERFLOW_CREST_CM}
          </text>

          {/* HC-SR04 #1 Sensor + dashed acoustic cone */}
          <rect x="172" y="132" width="38" height="10" rx="1" fill="var(--color-navy)" />
          <path
            d={`M182 142 L166 ${chamberBottomY - upWaterH} M200 142 L216 ${chamberBottomY - upWaterH}`}
            stroke="var(--color-teal)"
            strokeWidth="1.5"
            strokeDasharray="4 4"
          />
          <text x="140" y="344" className="sim-label">
            UPSTREAM CHAMBER
          </text>
          <text x="140" y="362" className="sim-readout mono">
            {state.upstreamCm.toFixed(1)} cm / 15.0 cm
          </text>
        </g>

        {/* CONNECTING UNDERGROUND PIPE (36 mm ID, 55 cm) */}
        <g>
          <rect
            x="280"
            y="262"
            width="240"
            height="40"
            fill="var(--color-surface)"
            stroke="var(--color-navy)"
            strokeWidth="2.5"
          />
          <rect
            x="280"
            y="272"
            width="240"
            height="28"
            fill="var(--color-water)"
            opacity={pipeWaterOpacity}
          />
          {/* Debris rubble inside pipe */}
          {debrisBlocks.map((b, idx) => (
            <rect
              key={idx}
              x={b.x}
              y={b.y}
              width={b.w}
              height={b.h}
              rx="3"
              fill="#8C5327"
              stroke="#542F14"
              strokeWidth="1.5"
            />
          ))}
          <text x="292" y="254" className="sim-sublabel">
            PIPE Ø36 mm · DEBRIS {Math.round(spec.pipeBlockage * 100)}%
          </text>
        </g>

        {/* DOWNSTREAM CHAMBER */}
        <g>
          <rect
            x="520"
            y={chamberTopY}
            width="140"
            height={chamberHeight}
            fill="var(--color-surface)"
            stroke="var(--color-navy)"
            strokeWidth="2.5"
          />
          <rect
            x="522"
            y={chamberBottomY - downWaterH}
            width="136"
            height={downWaterH}
            fill="var(--color-water)"
            opacity="0.72"
            className="sim-water-fill"
          />
          {/* HC-SR04 #2 Sensor + dashed acoustic cone */}
          <rect x="571" y="132" width="38" height="10" rx="1" fill="var(--color-navy)" />
          <path
            d={`M581 142 L565 ${chamberBottomY - downWaterH} M599 142 L615 ${chamberBottomY - downWaterH}`}
            stroke="var(--color-teal)"
            strokeWidth="1.5"
            strokeDasharray="4 4"
          />
          <text x="520" y="344" className="sim-label">
            DOWNSTREAM CHAMBER
          </text>
          <text x="520" y="362" className="sim-readout mono">
            {state.downstreamCm.toFixed(1)} cm / 15.0 cm
          </text>
        </g>

        {/* OUTLET PIPE TO COLLECTION TANK */}
        <g>
          <rect
            x="660"
            y="268"
            width="52"
            height="28"
            fill="var(--color-surface)"
            stroke="var(--color-navy)"
            strokeWidth="2"
          />
          <rect x="660" y="276" width="52" height="18" fill="var(--color-water)" opacity="0.65" />
          <rect
            x="712"
            y="210"
            width="90"
            height="110"
            fill="var(--color-surface)"
            stroke="var(--color-navy)"
            strokeWidth="2"
          />
          <rect
            x="714"
            y={320 - Math.min(95, (state.tankCm / 15) * 95)}
            width="86"
            height={Math.min(95, (state.tankCm / 15) * 95)}
            fill="var(--color-water)"
            opacity="0.55"
            className="sim-water-fill"
          />
          <text x="712" y="200" className="sim-sublabel">
            TANK (HC-SR04 #3)
          </text>
          <text x="712" y="344" className="sim-label">
            OUTLET Q_est
          </text>
          <text x="712" y="362" className="sim-readout mono">
            {state.outletDischargeLpm.toFixed(1)} L/min
          </text>
        </g>
      </svg>

      <figcaption className="sim-figcaption">
        Simulation cross-section (not measured sensor data). Scenario: <strong>{spec.name}</strong>.{' '}
        {spec.summary}
      </figcaption>
    </figure>
  );
}
