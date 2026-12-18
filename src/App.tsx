import { Route, Routes } from 'react-router-dom';
import { APP_ROUTES } from './config/routes';
import { AppProvider } from './context/AppContext';
import { AppLayout } from './layouts/AppLayout';
import { AdminPage } from './pages/AdminPage';
import { AlertsPage } from './pages/AlertsPage';
import { BuildAndCostPage } from './pages/BuildAndCostPage';
import { BusinessPage } from './pages/BusinessPage';
import { DashboardPage } from './pages/DashboardPage';
import { DrainMapPage } from './pages/DrainMapPage';
import { ExperimentsPage } from './pages/ExperimentsPage';
import {
  AboutPage,
  FaqPage,
  FeedbackPage,
  GlossaryPage,
  ImageCreditsPage,
  PrivacyPage,
  ReferencesPage,
  TermsPage,
} from './pages/GovernancePages';
import { HomePage } from './pages/HomePage';
import { HowItWorksPage } from './pages/HowItWorksPage';
import { JudgesModePage } from './pages/JudgesModePage';
import { LoginPage } from './pages/LoginPage';
import { OpenDataPage } from './pages/OpenDataPage';
import { NotFoundPage, RouteOverviewPage } from './pages/PageShell';
import { ProblemPage } from './pages/ProblemPage';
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
            else if (route.path === '/problem') element = <ProblemPage />;
            else if (route.path === '/map') element = <DrainMapPage />;
            else if (route.path === '/open-data') element = <OpenDataPage />;
            else if (route.path === '/experiments') element = <ExperimentsPage />;
            else if (route.path === '/business') element = <BusinessPage />;
            else if (route.path === '/about') element = <AboutPage />;
            else if (route.path === '/privacy') element = <PrivacyPage />;
            else if (route.path === '/terms') element = <TermsPage />;
            else if (route.path === '/feedback') element = <FeedbackPage />;
            else if (route.path === '/faq') element = <FaqPage />;
            else if (route.path === '/glossary') element = <GlossaryPage />;
            else if (route.path === '/references') element = <ReferencesPage />;
            else if (route.path === '/image-credits') element = <ImageCreditsPage />;
            else if (route.path === '/admin') element = <AdminPage />;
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
