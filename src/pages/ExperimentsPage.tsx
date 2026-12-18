import { useEffect, useState } from 'react';
import { PrototypePhotoPlaceholder } from '../components/MediaFigures';

interface ExperimentRow {
  id: number;
  code: string;
  condition: string;
  run_number: number;
  passive_result: string;
  active_result: string;
  ground_truth: string;
}

const PROTOCOL_MATRIX = [
  { code: 'E01', condition: 'Clear drain — low inflow', target: 'NORMAL', runsReq: 5 },
  { code: 'E02', condition: 'Clear drain — high inflow', target: 'HIGH_INFLOW', runsReq: 5 },
  { code: 'E03', condition: '25% underground blockage', target: 'SUSPECTED_BLOCKAGE', runsReq: 5 },
  { code: 'E04', condition: '50% underground blockage', target: 'SUSPECTED_BLOCKAGE', runsReq: 5 },
  { code: 'E05', condition: '75% underground blockage', target: 'SUSPECTED_BLOCKAGE', runsReq: 5 },
  { code: 'E06', condition: '100% full outlet blockage', target: 'SUSPECTED_BLOCKAGE', runsReq: 5 },
  {
    code: 'E07',
    condition: 'Blocked grate / surface inlet',
    target: 'SUSPECTED_BLOCKAGE',
    runsReq: 5,
  },
  { code: 'E08', condition: 'Downstream backwater', target: 'BACKWATER', runsReq: 5 },
];

export function ExperimentsPage() {
  const [runs, setRuns] = useState<ExperimentRow[]>([]);

  useEffect(() => {
    const base =
      (import.meta.env.VITE_API_BASE_URL as string | undefined) || 'http://localhost:8000';
    fetch(`${base}/api/experiments`)
      .then((r) => r.json())
      .then((rows: ExperimentRow[]) => {
        if (Array.isArray(rows)) setRuns(rows);
      })
      .catch(() => setRuns([]));
  }, []);

  const hasEnoughForMl = runs.length >= 40;

  return (
    <div className="container">
      <div className="eyebrow">Empirical Validation (E01–E08)</div>
      <h1>Experiments & Validation</h1>
      <p>
        JalRakshak publishes accuracy metrics strictly from physical benchtop experiments. Until at
        least 5 runs per condition (40 runs total) are logged, accuracy remains{' '}
        <strong>Not yet measured</strong>.
      </p>

      {/* Honest Empty State / Live Counts */}
      <section
        className="panel"
        style={{ marginBottom: 'var(--space-6)', borderLeft: '4px solid var(--color-info)' }}
      >
        <div className="eyebrow">Current Recorded Physical Runs</div>
        <h2 className="mono">{runs.length} / 40 runs recorded — Accuracy: Not yet measured</h2>
        <p style={{ marginBottom: 0 }}>
          {runs.length === 0
            ? 'Designed empty state: no physical benchtop runs have been uploaded to /api/experiments yet. Software simulation runs are excluded from validation tables.'
            : 'Physical runs recorded via POST /api/experiments.'}
        </p>
      </section>

      {/* Protocol Matrix & Passive vs Active Comparison */}
      <section className="panel" style={{ marginBottom: 'var(--space-6)' }}>
        <h2>Test Matrix & Passive vs. Active Comparison</h2>
        <div
          className="table-scroll"
          tabIndex={0}
          role="region"
          aria-label="Experiment matrix E01 to E08"
        >
          <table className="data-table">
            <thead>
              <tr>
                <th scope="col">Code</th>
                <th scope="col">Condition</th>
                <th scope="col">Ground Truth</th>
                <th scope="col">Runs Logged</th>
                <th scope="col">Passive vs. Active Result</th>
              </tr>
            </thead>
            <tbody>
              {PROTOCOL_MATRIX.map((row) => {
                const matching = runs.filter((r) => r.code === row.code);
                return (
                  <tr key={row.code}>
                    <td className="mono">{row.code}</td>
                    <td>{row.condition}</td>
                    <td className="mono">{row.target}</td>
                    <td className="mono">
                      {matching.length} / {row.runsReq}
                    </td>
                    <td style={{ color: 'var(--color-ink-muted)' }}>
                      {matching.length === 0
                        ? 'Pending physical bench trials'
                        : `${matching.filter((m) => m.active_result === m.ground_truth).length}/${matching.length} active match`}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* Rules vs ML Comparison (Explicitly Gated) */}
      <section className="panel">
        <div className="eyebrow">Rules First · Optional Small-Sample ML Gate</div>
        <h2>Decision Tree / Random Forest Comparison</h2>
        {hasEnoughForMl ? (
          <p>Sufficient real runs recorded to execute Leave-One-Run-Out cross-validation.</p>
        ) : (
          <p style={{ marginBottom: 0, color: 'var(--color-ink-muted)' }}>
            <strong>Disabled (needs ≥ 40 real E01–E08 runs):</strong> Synthetic simulation outputs
            are never used to train or claim ML accuracy. Once real benchtop data exist, this panel
            evaluates Leave-One-Run-Out (LORO) accuracy and feature importance against the
            rule-based hydraulic classifier.
          </p>
        )}
      </section>

      <section style={{ marginTop: 'var(--space-6)' }}>
        <PrototypePhotoPlaceholder
          title="E01–E08 Physical Benchtop Apparatus"
          description="Reserved for real benchtop photographs showing the 25%/50%/75%/100% perforated pipe inserts, grate obstruction sheet, and elevated backwater weir during trials."
        />
      </section>
    </div>
  );
}
