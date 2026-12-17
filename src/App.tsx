import { Route, Routes } from 'react-router-dom';
import { APP_ROUTES } from './config/routes';
import { AppProvider } from './context/AppContext';
import { AppLayout } from './layouts/AppLayout';
import { HomeStarterPage, NotFoundPage, RouteOverviewPage } from './pages/PageShell';

export function App() {
  return (
    <AppProvider>
      <AppLayout>
        <Routes>
          {APP_ROUTES.map((route) => (
            <Route
              key={route.path}
              path={route.path}
              element={
                route.path === '/' ? <HomeStarterPage /> : <RouteOverviewPage route={route} />
              }
            />
          ))}
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </AppLayout>
    </AppProvider>
  );
}

export default App;
