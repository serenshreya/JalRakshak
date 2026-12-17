import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { BRAND } from '../config/brand';
import { MORE_NAV_ROUTES, PRIMARY_NAV_ROUTES } from '../config/routes';
import { useAppContext } from '../context/appContextValue';
import { Icon } from './icons/Icon';
import { ModeSwitch } from './ModeSwitch';
import './Shell.css';

export function AppHeader() {
  const { mode, theme, toggleTheme } = useAppContext();
  const [moreOpen, setMoreOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const moreRef = useRef<HTMLDivElement | null>(null);
  const location = useLocation();

  useEffect(() => {
    setMoreOpen(false);
    setMobileOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMoreOpen(false);
        setMobileOpen(false);
      }
    };
    const onClickOutside = (e: MouseEvent) => {
      if (moreRef.current && !moreRef.current.contains(e.target as Node)) {
        setMoreOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('mousedown', onClickOutside);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('mousedown', onClickOutside);
    };
  }, []);

  const logoSrc = theme === 'dark' ? BRAND.logos.darkLockup : BRAND.logos.lightLockup;

  return (
    <header className="app-header">
      <div className="container container--wide app-header__bar">
        <Link to="/" className="app-header__brand" aria-label={`${BRAND.siteName} home`}>
          <img
            src={logoSrc}
            alt={BRAND.siteName}
            className="app-header__logo"
            width={160}
            height={40}
          />
        </Link>

        <nav className="app-header__nav" aria-label="Primary navigation">
          {PRIMARY_NAV_ROUTES.map((route) => (
            <NavLink
              key={route.path}
              to={route.path}
              className="app-header__link"
              aria-current={location.pathname === route.path ? 'page' : undefined}
            >
              {route.label}
            </NavLink>
          ))}

          <div className="app-header__more-wrap" ref={moreRef}>
            <button
              type="button"
              className="btn btn--ghost"
              aria-expanded={moreOpen}
              aria-haspopup="menu"
              onClick={() => setMoreOpen((v) => !v)}
            >
              More
              <Icon name="chevron-down" size={16} />
            </button>
            {moreOpen && (
              <div className="app-header__dropdown" role="menu">
                {MORE_NAV_ROUTES.map((route) => (
                  <Link
                    key={route.path}
                    to={route.path}
                    role="menuitem"
                    className="app-header__link"
                    aria-current={location.pathname === route.path ? 'page' : undefined}
                  >
                    {route.label}
                  </Link>
                ))}
              </div>
            )}
          </div>
        </nav>

        <div className="app-header__controls">
          <ModeSwitch />
          <button
            type="button"
            className="btn btn--ghost"
            onClick={toggleTheme}
            aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
            title={theme === 'dark' ? 'Light theme' : 'Dark theme'}
          >
            <Icon name={theme === 'dark' ? 'sun' : 'moon'} size={18} />
          </button>
          <Link to="/login" className="btn btn--secondary">
            Sign in
          </Link>
        </div>

        <div className="app-header__mobile-controls">
          <span className="badge badge--info">{mode}</span>
          <button
            type="button"
            className="btn btn--ghost"
            onClick={toggleTheme}
            aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
          >
            <Icon name={theme === 'dark' ? 'sun' : 'moon'} size={18} />
          </button>
          <button
            type="button"
            className="btn btn--secondary"
            aria-label="Open navigation menu"
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen(true)}
          >
            <Icon name="menu" size={20} />
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="mobile-sheet" role="dialog" aria-modal="true" aria-label="Site navigation">
          <div className="mobile-sheet__header">
            <span className="mono">{BRAND.siteName}</span>
            <button
              type="button"
              className="btn btn--ghost"
              aria-label="Close navigation menu"
              onClick={() => setMobileOpen(false)}
            >
              <Icon name="close" size={20} />
            </button>
          </div>
          <div className="mobile-sheet__list">
            <div style={{ marginBottom: '0.75rem' }}>
              <ModeSwitch />
            </div>
            {[...PRIMARY_NAV_ROUTES, ...MORE_NAV_ROUTES].map((route) => (
              <Link
                key={route.path}
                to={route.path}
                className="app-header__link"
                aria-current={location.pathname === route.path ? 'page' : undefined}
              >
                {route.label}
              </Link>
            ))}
            <Link to="/login" className="btn btn--primary" style={{ marginTop: '0.75rem' }}>
              Sign in
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
