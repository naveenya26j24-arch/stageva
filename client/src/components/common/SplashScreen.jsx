import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import FolkIcon from './FolkIcon';
import { apiClient } from '../../services/apiClient';
import {
  SPLASH_SESSION_KEY,
  resolvePostSplashRoute,
} from '../../utils/navigationState';
import './SplashScreen.css';

export function SplashScreen({
  onComplete,
  onboardingEnabled = false,
  authEnabled = false,
  standalone = false,
}) {
  const navigate = useNavigate();
  const [progress, setProgress] = useState(18);
  const [statusLabel, setStatusLabel] = useState('Tuning folk heritage archive');
  const [exiting, setExiting] = useState(false);

  useEffect(() => {
    let active = true;

    const timer1 = setTimeout(() => {
      if (!active) return;
      setProgress(58);
      setStatusLabel('Checking session & preferences');
    }, 380);

    apiClient
      .get('/health')
      .catch(() => null)
      .finally(() => {
        if (!active) return;
        setProgress(88);
        setStatusLabel('Preparing Stageva workspace');
      });

    const timer2 = setTimeout(() => {
      if (!active) return;
      setProgress(100);
      setExiting(true);
    }, 1150);

    const timer3 = setTimeout(() => {
      if (!active) return;
      try {
        sessionStorage.setItem(SPLASH_SESSION_KEY, 'true');
      } catch {
        // Ignore sessionStorage errors
      }
      const destination = resolvePostSplashRoute({ onboardingEnabled, authEnabled });
      if (onComplete) {
        onComplete(destination);
      }
      if (standalone || destination !== '/') {
        navigate(destination, { replace: true });
      }
    }, 1550);

    return () => {
      active = false;
      clearTimeout(timer1);
      clearTimeout(timer2);
      clearTimeout(timer3);
    };
  }, [authEnabled, navigate, onboardingEnabled, onComplete, standalone]);

  return (
    <div
      className={`splash-screen ${exiting ? 'splash-screen--exiting' : ''}`}
      role="status"
      aria-live="polite"
      aria-label="Loading Stageva"
    >
      <div className="splash-card">
        <div className="splash-emblem" aria-hidden="true">
          <div className="splash-ring" />
          <div className="splash-ring-inner" />
          <div className="splash-logo-core">
            <FolkIcon name="diya" size={38} />
          </div>
        </div>

        <div>
          <h1 className="splash-title">Stageva</h1>
          <p className="splash-subtitle">
            Discover Indian Folk Performances &amp; Master Every Stage Moment
          </p>
        </div>

        <div className="splash-progress-wrap">
          <div className="splash-progress-track">
            <div className="splash-progress-bar" style={{ width: `${progress}%` }} />
          </div>
          <div className="splash-status">
            <span>{statusLabel}</span>
            <span className="splash-dots" aria-hidden="true">
              <span />
              <span />
              <span />
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
