import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api, type AuthUser } from '../services/api';

interface AuditRow {
  id: number;
  user_id: number | null;
  action: string;
  target: string;
  ts: string;
  ip_hash: string;
}

interface CalibrationRow {
  id: number;
  device_id: string;
  parameter: string;
  value: number;
  unit: string;
  source_experiment: string;
}

export function AdminPage() {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [calibration, setCalibration] = useState<CalibrationRow[]>([]);
  const [audit, setAudit] = useState<AuditRow[]>([]);
  const [error, setError] = useState<string | null>(null);

  const base = (import.meta.env.VITE_API_BASE_URL as string | undefined) || 'http://localhost:8000';

  useEffect(() => {
    api
      .me()
      .then(async (res) => {
        setUser(res.user);
        if (res.user?.role === 'admin') {
          const [calRes, audRes] = await Promise.all([
            fetch(`${base}/api/admin/calibration`, { credentials: 'include' }),
            fetch(`${base}/api/admin/audit?limit=25`, { credentials: 'include' }),
          ]);
          if (calRes.ok) setCalibration((await calRes.json()) as CalibrationRow[]);
          if (audRes.ok) setAudit((await audRes.json()) as AuditRow[]);
        }
      })
      .catch(() => setError('Backend API offline or unauthenticated.'));
  }, [base]);

  if (!user || user.role !== 'admin') {
    return (
      <div className="container">
        <div className="panel">
          <div className="eyebrow">Restricted · Admin Role Required</div>
          <h1>Admin Console</h1>
          <p>
            {error
              ? error
              : 'Sign in with an administrator account to inspect calibration baselines, rotate device API keys, toggle open-data collectors, and view the hashed audit log.'}
          </p>
          <Link to="/login" className="btn btn--primary">
            Sign in
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="container container--wide">
      <div className="eyebrow">System Governance · {user.email}</div>
      <h1>Admin Console</h1>

      <section className="panel" style={{ marginBottom: 'var(--space-6)' }}>
        <h2>Calibration Baselines</h2>
        <div
          className="table-scroll"
          tabIndex={0}
          role="region"
          aria-label="Calibration baselines table"
        >
          <table className="data-table">
            <thead>
              <tr>
                <th scope="col">Device</th>
                <th scope="col">Parameter</th>
                <th scope="col">Value</th>
                <th scope="col">Source</th>
              </tr>
            </thead>
            <tbody>
              {calibration.map((c) => (
                <tr key={c.id}>
                  <td className="mono">{c.device_id}</td>
                  <td className="mono">{c.parameter}</td>
                  <td className="mono">
                    {c.value} {c.unit}
                  </td>
                  <td>{c.source_experiment}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="panel">
        <h2>Security Audit Log (Hashed IPs)</h2>
        <div className="table-scroll" tabIndex={0} role="region" aria-label="Audit log table">
          <table className="data-table">
            <thead>
              <tr>
                <th scope="col">Time (UTC)</th>
                <th scope="col">Action</th>
                <th scope="col">Target</th>
                <th scope="col">IP Hash</th>
              </tr>
            </thead>
            <tbody>
              {audit.map((a) => (
                <tr key={a.id}>
                  <td className="mono">{a.ts}</td>
                  <td className="mono">{a.action}</td>
                  <td className="mono">{a.target}</td>
                  <td className="mono">{a.ip_hash}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
