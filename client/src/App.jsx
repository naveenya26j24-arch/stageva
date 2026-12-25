import { useCallback, useEffect, useState } from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { Navbar } from './components/common/Navbar';
import { Footer } from './components/common/Footer';
import { Toast } from './components/common/Toast';
import { SplashScreen } from './components/common/SplashScreen';
import { HomePage } from './pages/HomePage';
import { ExplorePage } from './pages/ExplorePage';
import { FolkDetailPage } from './pages/FolkDetailPage';
import { PlannerPage } from './pages/PlannerPage';
import { PlanDetailPage } from './pages/PlanDetailPage';
import { GuidesPage } from './pages/GuidesPage';
import { NotFoundPage } from './pages/NotFoundPage';
import { SPLASH_SESSION_KEY } from './utils/navigationState';

function AppRoutes({ showToast }) {
  return (
    <Routes>
      <Route path="/splash" element={<SplashScreen standalone />} />
      <Route path="/" element={<HomePage />} />
      <Route path="/explore" element={<ExplorePage showToast={showToast} />} />
      <Route path="/explore/:identifier" element={<FolkDetailPage showToast={showToast} />} />
      <Route path="/planner" element={<PlannerPage showToast={showToast} />} />
      <Route path="/planner/:id" element={<PlanDetailPage showToast={showToast} />} />
      <Route path="/guides" element={<GuidesPage />} />
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}

export default function App() {
  const [toast, setToast] = useState(null);
  const [showSplash, setShowSplash] = useState(() => {
    try {
      return sessionStorage.getItem(SPLASH_SESSION_KEY) !== 'true';
    } catch {
      return true;
    }
  });

  const showToast = useCallback((message, type = 'success') => {
    setToast({ message, type, id: Date.now() });
  }, []);

  useEffect(() => {
    if (!toast) return undefined;
    const timer = setTimeout(() => setToast(null), 3500);
    return () => clearTimeout(timer);
  }, [toast]);

  return (
    <BrowserRouter>
      {showSplash ? (
        <SplashScreen
          onComplete={() => setShowSplash(false)}
          onboardingEnabled={false}
          authEnabled={false}
        />
      ) : null}
      <div className="app-shell">
        <Navbar />
        <main className="app-main">
          <AppRoutes showToast={showToast} />
        </main>
        <Footer />
        <Toast toast={toast} onDismiss={() => setToast(null)} />
      </div>
    </BrowserRouter>
  );
}
