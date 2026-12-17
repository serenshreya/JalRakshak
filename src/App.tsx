import { Route, Routes } from 'react-router-dom';
import { APP_ROUTES } from './config/routes';
import { AppProvider } from './context/AppContext';
import { AppLayout } from './layouts/AppLayout';
import { AlertsPage } from './pages/AlertsPage';
import { BuildAndCostPage } from './pages/BuildAndCostPage';
import { DashboardPage } from './pages/DashboardPage';
import { HomePage } from './pages/HomePage';
import { HowItWorksPage } from './pages/HowItWorksPage';
import { JudgesModePage } from './pages/JudgesModePage';
import { LoginPage } from './pages/LoginPage';
import { NotFoundPage, RouteOverviewPage } from './pages/PageShell';
import { SimulatorPage } from './pages/SimulatorPage';

export function App() {
  return (
    <AppProvider>
      <AppLayout>
        <Routes>
          {APP_ROUTES.map((route) => {
            let element = <RouteOverviewPage route={route} />;
            if (route.path === '/') element = <HomePage />;
            else if (route.path === '/simulator') element = <SimulatorPage />;
            else if (route.path === '/how-it-works') element = <HowItWorksPage />;
            else if (route.path === '/dashboard') element = <DashboardPage />;
            else if (route.path === '/alerts') element = <AlertsPage />;
            else if (route.path === '/build-and-cost') element = <BuildAndCostPage />;
            else if (route.path === '/judges') element = <JudgesModePage />;
            else if (route.path === '/login') element = <LoginPage />;

            return <Route key={route.path} path={route.path} element={element} />;
          })}
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </AppLayout>
    </AppProvider>
  );
}

export default App;
