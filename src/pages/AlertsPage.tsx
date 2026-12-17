import { useEffect, useState } from 'react';
import { Icon } from '../components/icons/Icon';
import { StatusBadge } from '../components/StatusBadge';
import { api, getAlertsExportUrl, type ApiAlert } from '../services/api';
import type { DrainDiagnosisState } from '../simulator/types';

const DEMO_FALLBACK_ALERTS: ApiAlert[] = [
  {
    id: 1,
    drain_id: 'JR-014',
    diagnostic_id: null,
    priority: 'MEDIUM',
    status: 'NEW',
    condition: 'SUSPECTED_BLOCKAGE',
    upstream_cm: 8.8,
    downstream_cm: 3.9,
    discharge_lpm: 0.7,
    recommended_action:
      'ILLUSTRATIVE / DEMO alert: inspect 36 mm underground pipe for obstruction.',
    mode: 'SIMULATED',
    created_at: '2026-12-18T00:00:00Z',
    updated_at: '2026-12-18T00:00:00Z',
    events: [
      {
        id: 1,
        from_status: 'NONE',
        to_status: 'NEW',
        note: 'Illustrative demo alert (backend offline fallback).',
        ts: '2026-12-18T00:00:00Z',
      },
    ],
  },
];

const LIFECYCLE_STEPS = ['NEW', 'ACKNOWLEDGED', 'DISPATCHED', 'RESOLVED'] as const;

export function AlertsPage() {
  const [alerts, setAlerts] = useState<ApiAlert[]>(DEMO_FALLBACK_ALERTS);
  const [statusFilter, setStatusFilter] = useState('');
  const [priorityFilter, setPriorityFilter] = useState('');
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState<ApiAlert | null>(null);
  const [note, setNote] = useState('');
  const [message, setMessage] = useState<string | null>(null);
  const [backendConnected, setBackendConnected] = useState(false);

  const loadAlerts = () => {
    const params: Record<string, string> = {};
    if (statusFilter) params.status = statusFilter;
    if (priorityFilter) params.priority = priorityFilter;
    if (search.trim()) params.search = search.trim();
    api
      .alerts(params)
      .then((rows) => {
        setBackendConnected(true);
        setAlerts(rows);
        if (selected) {
          const updated = rows.find((r) => r.id === selected.id) ?? null;
          setSelected(updated);
        }
      })
      .catch(() => {
        setBackendConnected(false);
        setAlerts(
          DEMO_FALLBACK_ALERTS.filter(
            (a) =>
              (!statusFilter || a.status === statusFilter) &&
              (!priorityFilter || a.priority === priorityFilter) &&
              (!search.trim() || a.drain_id.toLowerCase().includes(search.toLowerCase())),
          ),
        );
      });
  };

  useEffect(() => {
    loadAlerts();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [statusFilter, priorityFilter, search]);

  const handleTransition = async (toStatus: string) => {
    if (!selected) return;
    setMessage(null);
    if (!backendConnected) {
      setMessage(
        'Backend API is offline; start FastAPI and sign in as an operator to save transitions.',
      );
      return;
    }
    try {
      await api.transitionAlert(selected.id, toStatus, note);
      setNote('');
      setMessage(`Alert #${selected.id} transitioned to ${toStatus}.`);
      loadAlerts();
    } catch (err) {
      setMessage(err instanceof Error ? err.message : 'Unable to update alert.');
    }
  };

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
          <div className="eyebrow">Dispatch & Triage</div>
          <h1 style={{ marginBottom: 0 }}>Maintenance Alerts</h1>
        </div>
        <a
          href={getAlertsExportUrl()}
          className="btn btn--secondary"
          download="jalrakshak-alerts.csv"
        >
          <Icon name="download" size={16} />
          <span>Export CSV</span>
        </a>
      </div>

      {!backendConnected && (
        <div
          className="panel"
          style={{ marginBottom: 'var(--space-4)', borderLeft: '4px solid var(--color-amber)' }}
        >
          <strong>Illustrative / Demo Fallback:</strong> FastAPI backend is not reachable at the
          moment. Showing illustrative demo queue (`JR-014`).
        </div>
      )}

      {/* Filter Bar */}
      <div className="panel" style={{ marginBottom: 'var(--space-4)' }}>
        <div
          style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--space-3)', alignItems: 'end' }}
        >
          <label
            style={{ display: 'flex', flexDirection: 'column', gap: 4, fontSize: 'var(--text-xs)' }}
          >
            <span className="mono">Search Drain ID</span>
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="e.g. JR-014"
              style={{
                minHeight: 44,
                padding: '0 10px',
                borderRadius: 4,
                border: '1px solid var(--color-border-strong)',
              }}
            />
          </label>
          <label
            style={{ display: 'flex', flexDirection: 'column', gap: 4, fontSize: 'var(--text-xs)' }}
          >
            <span className="mono">Status</span>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              style={{
                minHeight: 44,
                padding: '0 10px',
                borderRadius: 4,
                border: '1px solid var(--color-border-strong)',
              }}
            >
              <option value="">All statuses</option>
              <option value="NEW">NEW</option>
              <option value="ACKNOWLEDGED">ACKNOWLEDGED</option>
              <option value="DISPATCHED">DISPATCHED</option>
              <option value="RESOLVED">RESOLVED</option>
              <option value="FALSE_ALARM">FALSE_ALARM</option>
            </select>
          </label>
          <label
            style={{ display: 'flex', flexDirection: 'column', gap: 4, fontSize: 'var(--text-xs)' }}
          >
            <span className="mono">Priority</span>
            <select
              value={priorityFilter}
              onChange={(e) => setPriorityFilter(e.target.value)}
              style={{
                minHeight: 44,
                padding: '0 10px',
                borderRadius: 4,
                border: '1px solid var(--color-border-strong)',
              }}
            >
              <option value="">All priorities</option>
              <option value="HIGH">HIGH</option>
              <option value="MEDIUM">MEDIUM</option>
              <option value="LOW">LOW</option>
            </select>
          </label>
        </div>
      </div>

      {/* Dense Alert Table */}
      <div
        className="panel table-scroll"
        tabIndex={0}
        role="region"
        aria-label="Maintenance alerts queue"
      >
        <table className="data-table">
          <thead>
            <tr>
              <th scope="col">ID</th>
              <th scope="col">Drain</th>
              <th scope="col">Condition</th>
              <th scope="col">Depths (Up / Dn)</th>
              <th scope="col">Q_est</th>
              <th scope="col">Priority</th>
              <th scope="col">Status</th>
              <th scope="col">Mode</th>
              <th scope="col">Action</th>
            </tr>
          </thead>
          <tbody>
            {alerts.map((al) => (
              <tr key={al.id}>
                <td className="mono">#{al.id}</td>
                <td className="mono">{al.drain_id}</td>
                <td>
                  <StatusBadge state={al.condition as DrainDiagnosisState} />
                </td>
                <td className="mono">
                  {al.upstream_cm.toFixed(1)} / {al.downstream_cm.toFixed(1)} cm
                </td>
                <td className="mono">{al.discharge_lpm.toFixed(1)} L/min</td>
                <td>
                  <span
                    className={`badge ${
                      al.priority === 'HIGH'
                        ? 'badge--red'
                        : al.priority === 'MEDIUM'
                          ? 'badge--amber'
                          : 'badge--ok'
                    }`}
                  >
                    {al.priority}
                  </span>
                </td>
                <td className="mono">{al.status}</td>
                <td className="mono">{al.mode}</td>
                <td>
                  <button
                    type="button"
                    className="btn btn--secondary"
                    onClick={() => {
                      setSelected(al);
                      setMessage(null);
                    }}
                  >
                    Inspect
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Alert Detail & Lifecycle Panel */}
      {selected && (
        <section
          className="panel"
          style={{ marginTop: 'var(--space-6)' }}
          aria-label="Selected alert details"
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h2>
              Alert #{selected.id} — {selected.drain_id} ({selected.mode})
            </h2>
            <button type="button" className="btn btn--ghost" onClick={() => setSelected(null)}>
              <Icon name="close" size={18} />
              <span>Close</span>
            </button>
          </div>
          <p>{selected.recommended_action}</p>

          {/* Lifecycle Stepper */}
          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              gap: 'var(--space-2)',
              marginBottom: 'var(--space-4)',
            }}
          >
            {LIFECYCLE_STEPS.map((st) => (
              <span key={st} className={`badge ${selected.status === st ? 'badge--info' : ''}`}>
                {st}
              </span>
            ))}
          </div>

          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              gap: 'var(--space-2)',
              alignItems: 'center',
            }}
          >
            <input
              type="text"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Operator transition note (recorded in audit log)"
              style={{
                flex: '1 1 260px',
                minHeight: 44,
                padding: '0 10px',
                borderRadius: 4,
                border: '1px solid var(--color-border-strong)',
              }}
            />
            {selected.status === 'NEW' && (
              <button
                type="button"
                className="btn btn--primary"
                onClick={() => handleTransition('ACKNOWLEDGED')}
              >
                Acknowledge
              </button>
            )}
            {(selected.status === 'NEW' || selected.status === 'ACKNOWLEDGED') && (
              <button
                type="button"
                className="btn btn--primary"
                onClick={() => handleTransition('DISPATCHED')}
              >
                Dispatch crew
              </button>
            )}
            {selected.status !== 'RESOLVED' && selected.status !== 'FALSE_ALARM' && (
              <>
                <button
                  type="button"
                  className="btn btn--secondary"
                  onClick={() => handleTransition('RESOLVED')}
                >
                  Mark resolved
                </button>
                <button
                  type="button"
                  className="btn btn--ghost"
                  onClick={() => handleTransition('FALSE_ALARM')}
                >
                  False alarm
                </button>
              </>
            )}
          </div>

          {message && (
            <p role="status" style={{ marginTop: 'var(--space-3)', fontWeight: 600 }}>
              {message}
            </p>
          )}
        </section>
      )}
    </div>
  );
}
