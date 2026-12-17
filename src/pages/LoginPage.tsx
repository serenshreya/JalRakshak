import { useEffect, useState, type FormEvent } from 'react';
import { api, type AuthUser } from '../services/api';

export function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [user, setUser] = useState<AuthUser | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  useEffect(() => {
    api
      .me()
      .then((res) => setUser(res.user))
      .catch(() => setUser(null));
  }, []);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setStatusMsg(null);
    if (!email.includes('@') || password.length < 8) {
      setError('Enter a valid email address and a password of at least 8 characters.');
      return;
    }
    try {
      const loggedIn = await api.login(email, password);
      setUser(loggedIn);
      setPassword('');
      setStatusMsg(`Signed in as ${loggedIn.email} (${loggedIn.role}).`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Sign-in failed.');
    }
  };

  const handleLogout = async () => {
    await api.logout();
    setUser(null);
    setStatusMsg('Signed out.');
  };

  return (
    <div className="container" style={{ maxWidth: 560 }}>
      <div className="panel">
        <div className="eyebrow">Operator & Admin Access</div>
        <h1>Sign in</h1>
        <p>
          Expo judges and public visitors do not need an account to view the Simulator, Home, How It
          Works, or read-only dashboards. Sign in is required only for alert triage, experiment
          logging, and admin calibration.
        </p>

        {user ? (
          <div>
            <p>
              Active session: <strong className="mono">{user.email}</strong> (role:{' '}
              <span className="badge badge--info">{user.role}</span>)
            </p>
            <button type="button" className="btn btn--secondary" onClick={handleLogout}>
              Sign out
            </button>
          </div>
        ) : (
          <form
            onSubmit={handleSubmit}
            style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}
          >
            <label style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
              <span className="mono" style={{ fontSize: 'var(--text-xs)' }}>
                Email
              </span>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoComplete="username"
                style={{
                  minHeight: 44,
                  padding: '0 10px',
                  borderRadius: 4,
                  border: '1px solid var(--color-border-strong)',
                }}
              />
            </label>
            <label style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
              <span className="mono" style={{ fontSize: 'var(--text-xs)' }}>
                Password
              </span>
              <input
                type="password"
                required
                minLength={8}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="current-password"
                style={{
                  minHeight: 44,
                  padding: '0 10px',
                  borderRadius: 4,
                  border: '1px solid var(--color-border-strong)',
                }}
              />
            </label>
            {error && (
              <div role="alert" style={{ color: 'var(--color-red)', fontSize: 'var(--text-sm)' }}>
                {error}
              </div>
            )}
            <button type="submit" className="btn btn--primary">
              Sign in
            </button>
          </form>
        )}

        {statusMsg && (
          <p role="status" style={{ marginTop: 'var(--space-3)', fontWeight: 600 }}>
            {statusMsg}
          </p>
        )}
      </div>
    </div>
  );
}
