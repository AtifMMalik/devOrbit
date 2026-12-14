import React, { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { ThemeProvider } from './context/ThemeContext';
import { ToastProvider } from './context/ToastContext';
import { WorkspaceProvider } from './context/WorkspaceContext';
import { ExtensionProvider } from './extensions/ExtensionContext';
import { AppLayout } from './components/layout/AppLayout';
import { AppPreloader } from './components/common/AppPreloader';
import { DashboardOverviewPage } from './pages/DashboardOverviewPage';
import { ProjectOverviewPage } from './pages/ProjectOverviewPage';
import { ProjectTasksPage } from './pages/ProjectTasksPage';
import { ProjectNotesPage } from './pages/ProjectNotesPage';
import { ProjectAnalyticsPage } from './pages/ProjectAnalyticsPage';
import { ProjectFeedPage } from './pages/ProjectFeedPage';
import { LandingPage } from './pages/LandingPage';
import { AnalyticsProfilePage } from './pages/AnalyticsProfilePage';
import { SettingsPage } from './pages/SettingsPage';
import { ExtensionDetailsPage } from './pages/ExtensionDetailsPage';
import { CreateProjectPage } from './pages/CreateProjectPage';
import { CreateTaskPage } from './pages/CreateTaskPage';
import { ProjectIdeasPage } from './pages/ProjectIdeasPage';
import { CreateIdeaPage } from './pages/CreateIdeaPage';
import { RecycleBinPage } from './pages/RecycleBinPage';
import { DocumentationPage } from './pages/documentation/DocumentationPage';

function LandingThemeGuard({ onPreloadSkip }) {
  const location = useLocation();
  const isExternalRoute =
    location.pathname === '/landing' || location.pathname.startsWith('/documentation');

  useEffect(() => {
    const styleEl = document.getElementById('devorbit-active-theme');
    if (styleEl) {
      styleEl.disabled = isExternalRoute;
    }
    if (isExternalRoute && onPreloadSkip) {
      onPreloadSkip();
    }
  }, [isExternalRoute, onPreloadSkip]);

  return null;
}

export default function App() {
  const [isPreloading, setIsPreloading] = useState(() => {
    if (typeof window === 'undefined') return false;
    const p = window.location.pathname;
    return p !== '/landing' && !p.startsWith('/documentation');
  });

  useEffect(() => {
    const savedFontSize = localStorage.getItem('devorbit_platform_font_size') || '15px';
    document.documentElement.style.fontSize = savedFontSize;
  }, []);

  return (
    <ThemeProvider>
      <ToastProvider>
        <ExtensionProvider>
          <WorkspaceProvider>
            {isPreloading && <AppPreloader onFinish={() => setIsPreloading(false)} minDuration={350} />}
            <BrowserRouter>
              <LandingThemeGuard onPreloadSkip={() => setIsPreloading(false)} />
              <Routes>
                <Route path="/landing" element={<LandingPage />} />
                <Route path="/documentation" element={<DocumentationPage section="overview" />} />
                <Route path="/documentation/starterGuide" element={<DocumentationPage section="starterGuide" />} />
                <Route path="/documentation/bestPractices" element={<DocumentationPage section="bestPractices" />} />
                <Route path="/documentation/architecture" element={<DocumentationPage section="architecture" />} />
                <Route path="/documentation/shortcuts" element={<DocumentationPage section="shortcuts" />} />
                <Route path="/documentation/*" element={<Navigate to="/documentation" replace />} />
                <Route path="/" element={<AppLayout />}>
                  <Route index element={<DashboardOverviewPage />} />
                  <Route path="analytics" element={<AnalyticsProfilePage />} />
                  <Route path="ideas" element={<ProjectIdeasPage />} />
                  <Route path="ideas/new" element={<CreateIdeaPage />} />
                  <Route path="ideas/:ideaId" element={<CreateIdeaPage />} />
                  <Route path="ideas/:ideaId/edit" element={<CreateIdeaPage />} />
                  <Route path="project/new" element={<CreateProjectPage />} />
                  <Route path="project/:projectId/edit" element={<CreateProjectPage />} />
                  <Route path="tasks/new" element={<CreateTaskPage />} />
                  <Route path="tasks/:taskId" element={<CreateTaskPage />} />
                  <Route path="tasks/:taskId/edit" element={<CreateTaskPage />} />
                  <Route path="project/:projectId" element={<Navigate to="tasks" replace />} />
                  <Route path="project/:projectId/tasks" element={<ProjectTasksPage />} />
                  <Route path="project/:projectId/tasks/new" element={<CreateTaskPage />} />
                  <Route path="project/:projectId/tasks/:taskId" element={<CreateTaskPage />} />
                  <Route path="project/:projectId/tasks/:taskId/edit" element={<CreateTaskPage />} />
                  <Route path="project/:projectId/overview" element={<ProjectOverviewPage />} />
                  <Route path="project/:projectId/notes" element={<ProjectNotesPage />} />
                  <Route path="project/:projectId/analytics" element={<ProjectAnalyticsPage />} />
                  <Route path="project/:projectId/feed" element={<ProjectFeedPage />} />
                  <Route path="recycle-bin" element={<RecycleBinPage />} />
                  <Route path="settings" element={<SettingsPage />} />
                  <Route path="extensions/:extensionId" element={<ExtensionDetailsPage />} />
                  <Route path="*" element={<Navigate to="/" replace />} />
                </Route>
              </Routes>
            </BrowserRouter>
          </WorkspaceProvider>
        </ExtensionProvider>
      </ToastProvider>
    </ThemeProvider>
  );
}
