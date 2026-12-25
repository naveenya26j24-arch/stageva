import { useCallback, useEffect, useState } from 'react';
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom';
import { Navbar } from './components/common/Navbar';
import { Footer } from './components/common/Footer';
import { Toast } from './components/common/Toast';
import { SplashScreen } from './components/common/SplashScreen';
import { ProtectedRoute } from './components/common/ProtectedRoute';
import { HomePage } from './pages/HomePage';
import { OnboardingPage } from './pages/OnboardingPage';
import { ExplorePage } from './pages/ExplorePage';
import { CategoryExplorerPage } from './pages/CategoryExplorerPage';
import { FolkDetailPage } from './pages/FolkDetailPage';
import { PlannerPage } from './pages/PlannerPage';
import { PlanDetailPage } from './pages/PlanDetailPage';
import { CalendarPage } from './pages/CalendarPage';
import { ProgressDashboardPage } from './pages/ProgressDashboardPage';
import { GuidesPage } from './pages/GuidesPage';
import { GuideDetailPage } from './pages/GuideDetailPage';
import { VideoLibraryPage } from './pages/VideoLibraryPage';
import { VideoDetailPage } from './pages/VideoDetailPage';
import { ImageGalleryPage } from './pages/ImageGalleryPage';
import { QuizPage } from './pages/QuizPage';
import { LoginPage } from './pages/LoginPage';
import { RegisterPage } from './pages/RegisterPage';
import { ForgotPasswordPage } from './pages/ForgotPasswordPage';
import { ResetPasswordPage } from './pages/ResetPasswordPage';
import { ProfilePage } from './pages/ProfilePage';
import { AdminDashboardPage } from './pages/AdminDashboardPage';
import { FeedbackPage } from './pages/FeedbackPage';
import { NotFoundPage } from './pages/NotFoundPage';
import { SPLASH_SESSION_KEY } from './utils/navigationState';

const CHROME_HIDDEN_PATHS = new Set(['/splash', '/onboarding']);

function NavigationStateSync() {
  const location = useLocation();
  useEffect(() => {
    try {
      sessionStorage.setItem('stageva_last_route', `${location.pathname}${location.search}`);
    } catch {
      // Ignore storage errors
    }
  }, [location.pathname, location.search]);
  return null;
}

function AppLayout({ showToast }) {
  const location = useLocation();
  const hideChrome = CHROME_HIDDEN_PATHS.has(location.pathname);

  return (
    <div className="app-shell">
      <NavigationStateSync />
      {!hideChrome ? <Navbar /> : null}
      <main className={hideChrome ? '' : 'app-main'}>
        <Routes>
          <Route
            path="/splash"
            element={<SplashScreen standalone onboardingEnabled authEnabled={false} />}
          />
          <Route path="/onboarding" element={<OnboardingPage />} />
          <Route path="/" element={<HomePage />} />
          <Route path="/explore" element={<ExplorePage showToast={showToast} />} />
          <Route path="/categories" element={<CategoryExplorerPage />} />
          <Route path="/explore/:identifier" element={<FolkDetailPage showToast={showToast} />} />
          <Route path="/planner" element={<PlannerPage showToast={showToast} />} />
          <Route path="/planner/:id" element={<PlanDetailPage showToast={showToast} />} />
          <Route path="/calendar" element={<CalendarPage showToast={showToast} />} />
          <Route path="/progress" element={<ProgressDashboardPage showToast={showToast} />} />
          <Route path="/feedback" element={<FeedbackPage showToast={showToast} />} />
          <Route path="/guides" element={<GuidesPage showToast={showToast} />} />
          <Route path="/guides/:identifier" element={<GuideDetailPage />} />
          <Route path="/videos" element={<VideoLibraryPage />} />
          <Route path="/videos/:identifier" element={<VideoDetailPage showToast={showToast} />} />
          <Route path="/gallery" element={<ImageGalleryPage />} />
          <Route path="/quiz" element={<QuizPage showToast={showToast} />} />
          <Route path="/learning" element={<GuidesPage showToast={showToast} />} />
          <Route path="/login" element={<LoginPage showToast={showToast} />} />
          <Route path="/register" element={<RegisterPage showToast={showToast} />} />
          <Route path="/forgot-password" element={<ForgotPasswordPage showToast={showToast} />} />
          <Route path="/reset-password" element={<ResetPasswordPage showToast={showToast} />} />
          <Route path="/reset-password/:token" element={<ResetPasswordPage showToast={showToast} />} />
          <Route
            path="/profile"
            element={
              <ProtectedRoute>
                <ProfilePage showToast={showToast} />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin"
            element={
              <ProtectedRoute requiredRole="admin">
                <AdminDashboardPage showToast={showToast} />
              </ProtectedRoute>
            }
          />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </main>
      {!hideChrome ? <Footer /> : null}
    </div>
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
          onboardingEnabled
          authEnabled={false}
        />
      ) : null}
      <AppLayout showToast={showToast} />
      <Toast toast={toast} onDismiss={() => setToast(null)} />
    </BrowserRouter>
  );
}
