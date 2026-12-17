import { useState } from 'react';
import { OVERFLOW_CREST_CM, SAFE_PULSE_CLEARANCE_CM } from '../simulator/scenarios';

export interface ChartPoint {
  label: string;
  upstreamCm: number;
  downstreamCm: number;
  tankCm: number;
  pulse?: boolean;
}

export function LevelChart({ points }: { points: ChartPoint[] }) {
  const [asTable, setAsTable] = useState(false);

  const width = 760;
  const height = 270;
  const padL = 44;
  const padR = 96;
  const padT = 20;
  const padB = 32;
  const innerW = width - padL - padR;
  const innerH = height - padT - padB;
  const maxY = 15.0;

  const xFor = (idx: number) =>
    points.length <= 1 ? padL : padL + (idx / (points.length - 1)) * innerW;
  const yFor = (cm: number) => padT + innerH - (Math.max(0, Math.min(maxY, cm)) / maxY) * innerH;

  const buildPath = (getter: (p: ChartPoint) => number) =>
    points
      .map(
        (p, idx) => `${idx === 0 ? 'M' : 'L'}${xFor(idx).toFixed(1)},${yFor(getter(p)).toFixed(1)}`,
      )
      .join(' ');

  const last = points[points.length - 1];

  return (
    <section className="panel" aria-labelledby="level-chart-heading">
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: 'var(--space-2)',
          marginBottom: 'var(--space-3)',
        }}
      >
        <div>
          <h2 id="level-chart-heading" style={{ fontSize: 'var(--text-xl)', marginBottom: 0 }}>
            Chamber & tank depth trend (cm)
          </h2>
        </div>
        <button type="button" className="btn btn--secondary" onClick={() => setAsTable((v) => !v)}>
          {asTable ? 'View as chart' : 'View as table'}
        </button>
      </div>

      {points.length === 0 ? (
        <div
          style={{
            padding: 'var(--space-8)',
            textAlign: 'center',
            border: '1px dashed var(--color-border-strong)',
            borderRadius: 'var(--radius-sm)',
            color: 'var(--color-ink-muted)',
          }}
        >
          No telemetry points received in this mode yet.
        </div>
      ) : asTable ? (
        <div className="table-scroll" tabIndex={0} role="region" aria-label="Depth readings table">
          <table className="data-table">
            <thead>
              <tr>
                <th scope="col">Time</th>
                <th scope="col">Upstream (cm)</th>
                <th scope="col">Downstream (cm)</th>
                <th scope="col">Tank (cm)</th>
                <th scope="col">AHDM pulse</th>
              </tr>
            </thead>
            <tbody>
              {points
                .slice()
                .reverse()
                .slice(0, 15)
                .map((pt, i) => (
                  <tr key={`${pt.label}-${i}`}>
                    <td className="mono">{pt.label}</td>
                    <td className="mono">{pt.upstreamCm.toFixed(1)}</td>
                    <td className="mono">{pt.downstreamCm.toFixed(1)}</td>
                    <td className="mono">{pt.tankCm.toFixed(1)}</td>
                    <td className="mono">{pt.pulse ? 'PULSE' : '—'}</td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      ) : (
        <svg
          viewBox={`0 0 ${width} ${height}`}
          style={{ width: '100%', height: 'auto', display: 'block' }}
          role="img"
          aria-label="Time-series chart of upstream chamber, downstream chamber, and collection tank depths in centimetres."
        >
          {/* Y Gridlines */}
          {[0, 5, 10, 15].map((cm) => {
            const y = yFor(cm);
            return (
              <g key={cm}>
                <line
                  x1={padL}
                  y1={y}
                  x2={padL + innerW}
                  y2={y}
                  stroke="var(--color-border)"
                  strokeWidth="1"
                />
                <text
                  x={padL - 8}
                  y={y + 4}
                  textAnchor="end"
                  fontFamily="monospace"
                  fontSize="11"
                  fill="var(--color-ink-muted)"
                >
                  {cm}
                </text>
              </g>
            );
          })}

          {/* Threshold lines */}
          <line
            x1={padL}
            y1={yFor(OVERFLOW_CREST_CM)}
            x2={padL + innerW}
            y2={yFor(OVERFLOW_CREST_CM)}
            stroke="var(--color-red)"
            strokeWidth="1.5"
            strokeDasharray="6 4"
          />
          <text
            x={padL + innerW + 6}
            y={yFor(OVERFLOW_CREST_CM) + 4}
            fontFamily="monospace"
            fontSize="10"
            fill="var(--color-red)"
          >
            Crest {OVERFLOW_CREST_CM}
          </text>

          <line
            x1={padL}
            y1={yFor(SAFE_PULSE_CLEARANCE_CM)}
            x2={padL + innerW}
            y2={yFor(SAFE_PULSE_CLEARANCE_CM)}
            stroke="var(--color-amber)"
            strokeWidth="1.2"
            strokeDasharray="3 4"
          />
          <text
            x={padL + innerW + 6}
            y={yFor(SAFE_PULSE_CLEARANCE_CM) + 4}
            fontFamily="monospace"
            fontSize="10"
            fill="var(--color-amber-text)"
          >
            Pulse limit
          </text>

          {/* AHDM Pulse vertical markers */}
          {points.map((pt, idx) =>
            pt.pulse ? (
              <line
                key={`pulse-${idx}`}
                x1={xFor(idx)}
                y1={padT}
                x2={xFor(idx)}
                y2={padT + innerH}
                stroke="var(--color-teal)"
                strokeWidth="1.5"
                strokeDasharray="3 3"
              />
            ) : null,
          )}

          {/* Data Polylines */}
          <path
            d={buildPath((p) => p.tankCm)}
            fill="none"
            stroke="var(--color-drain-500)"
            strokeWidth="1.75"
            strokeDasharray="4 3"
          />
          <path
            d={buildPath((p) => p.downstreamCm)}
            fill="none"
            stroke="var(--color-teal)"
            strokeWidth="2.2"
          />
          <path
            d={buildPath((p) => p.upstreamCm)}
            fill="none"
            stroke="var(--color-water)"
            strokeWidth="2.8"
          />

          {/* Direct end labels */}
          {last && (
            <>
              <text
                x={padL + innerW + 6}
                y={yFor(last.upstreamCm) + 4}
                fontFamily="monospace"
                fontSize="11"
                fontWeight="600"
                fill="var(--color-water)"
              >
                Up {last.upstreamCm.toFixed(1)}
              </text>
              <text
                x={padL + innerW + 6}
                y={yFor(last.downstreamCm) + 14}
                fontFamily="monospace"
                fontSize="11"
                fontWeight="600"
                fill="var(--color-teal-text)"
              >
                Dn {last.downstreamCm.toFixed(1)}
              </text>
            </>
          )}

          {/* X Axis first & last labels */}
          {points.length > 0 && (
            <>
              <text
                x={padL}
                y={height - 8}
                fontFamily="monospace"
                fontSize="10"
                fill="var(--color-ink-muted)"
              >
                {points[0].label}
              </text>
              <text
                x={padL + innerW}
                y={height - 8}
                textAnchor="end"
                fontFamily="monospace"
                fontSize="10"
                fill="var(--color-ink-muted)"
              >
                {points[points.length - 1].label}
              </text>
            </>
          )}
        </svg>
      )}
    </section>
  );
}
