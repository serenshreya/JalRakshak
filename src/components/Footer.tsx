import { Link } from 'react-router-dom';
import { BRAND } from '../config/brand';
import { FOOTER_LEGAL_ROUTES, MORE_NAV_ROUTES, PRIMARY_NAV_ROUTES } from '../config/routes';
import { useAppContext } from '../context/appContextValue';

export function Footer() {
  const { theme } = useAppContext();
  const logoSrc = theme === 'dark' ? BRAND.logos.darkLockup : BRAND.logos.lightLockup;

  return (
    <footer className="app-footer">
      <div className="container">
        <div className="app-footer__grid">
          <div>
            <img
              src={logoSrc}
              alt=""
              width={150}
              height={38}
              style={{ display: 'block', marginBottom: '0.75rem' }}
            />
            <p style={{ fontSize: 'var(--text-sm)', color: 'var(--color-ink-muted)' }}>
              <strong>{BRAND.moduleName}</strong> — {BRAND.moduleTagline} Hosted under{' '}
              {BRAND.siteName}. Built for transparent stormwater drainage diagnostics in{' '}
              {BRAND.locationContext}.
            </p>
            <p style={{ fontSize: 'var(--text-xs)', color: 'var(--color-ink-muted)' }}>
              Honesty notice: software simulations, uncalibrated default thresholds, and demo drain
              IDs are always explicitly labelled and separated from live hardware telemetry.
            </p>
          </div>

          <div>
            <h4>Core</h4>
            <ul className="app-footer__list">
              <li>
                <Link to="/">Home</Link>
              </li>
              {PRIMARY_NAV_ROUTES.map((r) => (
                <li key={r.path}>
                  <Link to={r.path}>{r.label}</Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4>Context & Expo</h4>
            <ul className="app-footer__list">
              {MORE_NAV_ROUTES.map((r) => (
                <li key={r.path}>
                  <Link to={r.path}>{r.label}</Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4>Governance & Data</h4>
            <ul className="app-footer__list">
              {FOOTER_LEGAL_ROUTES.map((r) => (
                <li key={r.path}>
                  <Link to={r.path}>{r.label}</Link>
                </li>
              ))}
              <li>
                <a href={BRAND.repositoryUrl} target="_blank" rel="noreferrer">
                  GitHub Repository
                </a>
              </li>
            </ul>
            <p
              style={{
                fontSize: 'var(--text-xs)',
                color: 'var(--color-ink-muted)',
                marginTop: '0.75rem',
              }}
            >
              Open data attributions: OpenStreetMap (ODbL), Open-Meteo, NASA POWER/GPM, OpenAlex,
              Crossref.
            </p>
          </div>
        </div>

        <div className="app-footer__bottom">
          <span>
            {BRAND.siteName} / {BRAND.moduleName} — Proposed invention; prior-art search pending.
          </span>
          <span>Theme: Young Innovators for Viksit Bharat</span>
        </div>
      </div>
    </footer>
  );
}
