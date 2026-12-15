import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { ProjectProvider, useProject } from './hooks/useProject';
import { DashboardPage } from './pages/DashboardPage';
import { OnboardingPage } from './pages/OnboardingPage';

import { lazy, Suspense } from 'react';
const Studio = lazy(() => import('./studio/Studio'));
const studio = (
  <Suspense fallback={<p>Abrindo a maquete…</p>}>
    <Studio />
  </Suspense>
);
const EngineeringPage = lazy(() => import('./pages/EngineeringPage'));

function AppRoutes() {
  const { project, loading } = useProject();

  if (loading) {
    return (
      <div
        className="min-h-screen flex items-center justify-center text-on-surface"
        style={{ fontFamily: 'Manrope, sans-serif' }}
      >
        <p>Carregando painel de planejamento...</p>
      </div>
    );
  }

  return (
    <Routes>
      <Route
        path="/engenharia/:stage?/:tab?"
        element={
          <Suspense fallback={<p>Carregando plano de engenharia…</p>}>
            <EngineeringPage />
          </Suspense>
        }
      />
      <Route path="/" element={project ? <DashboardPage /> : studio} />
      <Route path="/casa/:tab?" element={studio} />
      <Route path="/onboarding" element={project ? <Navigate to="/" replace /> : <OnboardingPage />} />
    </Routes>
  );
}

function App() {
  return (
    <BrowserRouter>
      <ProjectProvider>
        <AppRoutes />
      </ProjectProvider>
    </BrowserRouter>
  );
}

export default App;
