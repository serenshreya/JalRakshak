import { Link } from 'react-router-dom';
import { BRAND } from '../config/brand';
import type { RouteMeta } from '../config/routes';

export function HomeStarterPage() {
  return (
    <div className="container">
      <div className="grid-12" style={{ alignItems: 'start' }}>
        <div style={{ gridColumn: '1 / -1' }} className="panel">
          <div className="eyebrow">
            {BRAND.moduleName} — {BRAND.moduleTagline}
          </div>
          <h1>Separate heavy rainfall from hidden drain blockages before roads flood.</h1>
          <p>
            {BRAND.moduleDescription} Built under {BRAND.siteName} for transparent urban drainage
            diagnostics in {BRAND.locationContext}.
          </p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--space-3)' }}>
            <Link to="/simulator" className="btn btn--primary">
              Try the simulator
            </Link>
            <Link to="/how-it-works" className="btn btn--secondary">
              How it works
            </Link>
          </div>
        </div>
      </div>

      <section style={{ marginTop: 'var(--space-8)' }} className="panel">
        <h2>Phase 1 Status: Shell, Design System & Brand Config Active</h2>
        <p>
          The design tokens, responsive layout shell, mode switch, and brand asset pipeline are
          initialized. Interactive physics simulation, live FastAPI telemetry, and hardware docs
          will be delivered sequentially across Phases 2–6.
        </p>
      </section>
    </div>
  );
}

export function RouteOverviewPage({ route }: { route: RouteMeta }) {
  return (
    <div className="container">
      <div className="panel">
        <div className="eyebrow">
          {route.priority} · {BRAND.moduleName}
        </div>
        <h1>{route.label}</h1>
        <p>{route.description}</p>
        <p style={{ color: 'var(--color-ink-muted)', fontSize: 'var(--text-sm)' }}>
          Scheduled in the approved implementation roadmap. Navigation, layout, and metadata are
          wired cleanly with zero dead links.
        </p>
        <div style={{ display: 'flex', gap: 'var(--space-3)', flexWrap: 'wrap' }}>
          <Link to="/" className="btn btn--secondary">
            Return Home
          </Link>
          <Link to="/simulator" className="btn btn--primary">
            Open Simulator
          </Link>
        </div>
      </div>
    </div>
  );
}

export function NotFoundPage() {
  return (
    <div className="container">
      <div className="panel">
        <div className="eyebrow">404</div>
        <h1>Page not found</h1>
        <p>The requested route does not exist on {BRAND.siteName}.</p>
        <Link to="/" className="btn btn--primary">
          Back to Home
        </Link>
      </div>
    </div>
  );
}
