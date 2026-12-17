import { useEffect, type ReactNode } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { formatPageTitle } from '../config/brand';
import { APP_ROUTES, OPERATOR_TAB_ROUTES } from '../config/routes';
import { AppHeader } from '../components/AppHeader';
import { Footer } from '../components/Footer';
import { ModeBanner } from '../components/ModeBanner';
import { Icon, type IconName } from '../components/icons/Icon';

const TAB_ICONS: Record<string, IconName> = {
  '/simulator': 'chamber',
  '/dashboard': 'signal',
  '/alerts': 'alert',
  '/map': 'data-source',
};

export function AppLayout({ children }: { children: ReactNode }) {
  const location = useLocation();
  const routeMeta = APP_ROUTES.find((r) => r.path === location.pathname);
  const showTabBar = Boolean(routeMeta?.isOperatorRoute);

  useEffect(() => {
    document.title = formatPageTitle(routeMeta?.title);
  }, [routeMeta]);

  return (
    <>
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>
      <AppHeader />
      <ModeBanner />
      <main id="main-content" className={`app-main${showTabBar ? ' app-main--has-tabbar' : ''}`}>
        {children}
      </main>
      <Footer />
      {showTabBar && (
        <nav className="mobile-tabbar" aria-label="Operator quick navigation">
          {OPERATOR_TAB_ROUTES.map((route) => (
            <Link
              key={route.path}
              to={route.path}
              className="mobile-tabbar__item"
              aria-current={location.pathname === route.path ? 'page' : undefined}
            >
              <Icon name={TAB_ICONS[route.path] ?? 'signal'} size={18} />
              <span>{route.label}</span>
            </Link>
          ))}
        </nav>
      )}
    </>
  );
}
