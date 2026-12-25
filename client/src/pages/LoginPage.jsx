import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, LogIn } from 'lucide-react';
import { authService } from '../services/authService';
import { useAuth } from '../context/AuthContext';
import { Button } from '../components/common/Button';
import FolkIcon from '../components/common/FolkIcon';
import './AuthPages.css';

export function LoginPage({ showToast }) {
  const navigate = useNavigate();
  const location = useLocation();
  const { setSession } = useAuth();

  const prefilledEmail = location.state?.registeredEmail || '';
  const redirectPath = location.state?.from || '/';

  const [email, setEmail] = useState(prefilledEmail);
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');

    if (!email.trim() || !password) {
      setError('Please enter both your email address and password.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await authService.login({
        email: email.trim().toLowerCase(),
        password,
      });
      setSession(res.token, res.data);
      if (showToast) {
        showToast(res.message || 'Signed in to Stageva!', 'success');
      }
      navigate(redirectPath, { replace: true });
    } catch (err) {
      setError(err.message || 'Invalid credentials. Please try again.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="auth-page">
      <div className="auth-shell">
        <div className="auth-shell__banner">
          <div className="auth-shell__emblem" aria-hidden="true">
            <FolkIcon name="diya" size={24} />
          </div>
          <div>
            <h1>Sign In to Stageva</h1>
            <p>Access your rehearsal plans, bookmarks, and profile workspace.</p>
          </div>
        </div>

        <div className="auth-shell__body">
          <form className="stack-md" onSubmit={handleSubmit} noValidate>
            {location.state?.registeredEmail ? (
              <div
                className="field-success"
                style={{
                  padding: '10px 12px',
                  borderRadius: 10,
                  background: 'var(--success-soft)',
                }}
              >
                Registration complete! Sign in with your new credentials below.
              </div>
            ) : null}

            {error ? <div className="error-banner">{error}</div> : null}

            <div className="form-field">
              <label className="form-label" htmlFor="login-email">
                Email Address
              </label>
              <input
                id="login-email"
                className="form-input"
                type="email"
                required
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>

            <div className="form-field">
              <label className="form-label" htmlFor="login-password">
                Password
              </label>
              <div className="input-with-action">
                <input
                  id="login-password"
                  className="form-input"
                  type={showPassword ? 'text' : 'password'}
                  required
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
                <button
                  type="button"
                  className="input-icon-btn"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
              </div>
            </div>

            <Button type="submit" variant="primary" size="lg" disabled={submitting}>
              <LogIn size={18} />
              <span>{submitting ? 'Signing In...' : 'Sign In'}</span>
            </Button>
          </form>

          <div className="auth-footer-links">
            <Link to="/forgot-password">Forgot password?</Link>
            <span>
              New to Stageva? <Link to="/register">Create Account</Link>
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
