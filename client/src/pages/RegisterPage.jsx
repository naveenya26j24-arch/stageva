import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, UserPlus, CheckCircle2, AlertCircle } from 'lucide-react';
import { authService } from '../services/authService';
import { useDebounce } from '../hooks/useDebounce';
import { Button } from '../components/common/Button';
import FolkIcon from '../components/common/FolkIcon';
import { hasCompletedOnboarding } from '../utils/navigationState';
import './AuthPages.css';

function evaluatePassword(password) {
  const checks = {
    length: password.length >= 8,
    upper: /[A-Z]/.test(password),
    lower: /[a-z]/.test(password),
    number: /[0-9]/.test(password),
    symbol: /[^A-Za-z0-9]/.test(password),
  };
  const score = Object.values(checks).filter(Boolean).length;

  let label = 'Too weak';
  let color = '#b42318';
  if (score >= 5) {
    label = 'Strong';
    color = '#226b48';
  } else if (score === 4) {
    label = 'Good';
    color = '#2d7a4f';
  } else if (score === 3) {
    label = 'Fair';
    color = '#d18a22';
  }

  return {
    checks,
    score,
    percent: Math.min(100, score * 20),
    label,
    color,
    isAcceptable: checks.length && checks.upper && checks.lower && checks.number,
  };
}

export function RegisterPage({ showToast }) {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [emailStatus, setEmailStatus] = useState({ state: 'idle', message: '' });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const debouncedEmail = useDebounce(form.email.trim().toLowerCase(), 350);
  const strength = useMemo(() => evaluatePassword(form.password), [form.password]);

  useEffect(() => {
    if (!debouncedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(debouncedEmail)) {
      setEmailStatus({ state: 'idle', message: '' });
      return;
    }

    let active = true;
    setEmailStatus({ state: 'checking', message: 'Checking email availability...' });

    authService
      .checkEmail(debouncedEmail)
      .then((res) => {
        if (!active) return;
        if (res.available) {
          setEmailStatus({ state: 'available', message: 'Email is available' });
        } else {
          setEmailStatus({
            state: 'taken',
            message: 'An account with this email already exists',
          });
        }
      })
      .catch(() => {
        if (active) setEmailStatus({ state: 'idle', message: '' });
      });

    return () => {
      active = false;
    };
  }, [debouncedEmail]);

  const passwordsMatch =
    form.confirmPassword.length > 0 && form.password === form.confirmPassword;

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');

    if (form.name.trim().length < 2) {
      setError('Please enter your full name (at least 2 characters).');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      setError('Please enter a valid email address.');
      return;
    }
    if (emailStatus.state === 'taken') {
      setError('That email is already registered. Try signing in instead.');
      return;
    }
    if (!strength.isAcceptable) {
      setError(
        'Password must be at least 8 characters and include uppercase, lowercase, and a number.'
      );
      return;
    }
    if (form.password !== form.confirmPassword) {
      setError('Password and Confirm Password must match.');
      return;
    }

    setSubmitting(true);
    try {
      await authService.register({
        name: form.name.trim(),
        email: form.email.trim().toLowerCase(),
        password: form.password,
        confirmPassword: form.confirmPassword,
        onboardingCompleted: hasCompletedOnboarding(),
      });
      if (showToast) {
        showToast('Account created! You can now sign in.', 'success');
      }
      navigate('/login', {
        replace: true,
        state: { registeredEmail: form.email.trim().toLowerCase() },
      });
    } catch (err) {
      setError(err.message || 'Unable to register account.');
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
            <h1>Create Stageva Account</h1>
            <p>Join learners, artists &amp; cultural ensembles across India.</p>
          </div>
        </div>

        <div className="auth-shell__body">
          <form className="stack-md" onSubmit={handleSubmit} noValidate>
            {error ? <div className="error-banner">{error}</div> : null}

            <div className="form-field">
              <label className="form-label" htmlFor="reg-name">
                Full Name
              </label>
              <input
                id="reg-name"
                className="form-input"
                type="text"
                required
                placeholder="e.g. Ananya Krishnan"
                value={form.name}
                onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
              />
            </div>

            <div className="form-field">
              <label className="form-label" htmlFor="reg-email">
                Email Address
              </label>
              <input
                id="reg-email"
                className="form-input"
                type="email"
                required
                placeholder="you@example.com"
                value={form.email}
                onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
              />
              {emailStatus.state === 'available' ? (
                <span className="field-success" style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                  <CheckCircle2 size={13} /> {emailStatus.message}
                </span>
              ) : null}
              {emailStatus.state === 'taken' ? (
                <span className="field-error" style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                  <AlertCircle size={13} /> {emailStatus.message}
                </span>
              ) : null}
            </div>

            <div className="form-field">
              <label className="form-label" htmlFor="reg-password">
                Password
              </label>
              <div className="input-with-action">
                <input
                  id="reg-password"
                  className="form-input"
                  type={showPassword ? 'text' : 'password'}
                  required
                  placeholder="Minimum 8 characters"
                  value={form.password}
                  onChange={(e) => setForm((p) => ({ ...p, password: e.target.value }))}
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

              {form.password ? (
                <div className="strength-meter">
                  <div className="strength-track">
                    <div
                      className="strength-fill"
                      style={{ width: `${strength.percent}%`, backgroundColor: strength.color }}
                    />
                  </div>
                  <div className="strength-meta">
                    <span>Password strength</span>
                    <strong style={{ color: strength.color }}>{strength.label}</strong>
                  </div>
                  <div className="strength-rules">
                    <span className={strength.checks.length ? 'strength-rule--met' : ''}>
                      • 8+ characters
                    </span>
                    <span className={strength.checks.upper ? 'strength-rule--met' : ''}>
                      • Uppercase letter
                    </span>
                    <span className={strength.checks.lower ? 'strength-rule--met' : ''}>
                      • Lowercase letter
                    </span>
                    <span className={strength.checks.number ? 'strength-rule--met' : ''}>
                      • Number (0-9)
                    </span>
                  </div>
                </div>
              ) : null}
            </div>

            <div className="form-field">
              <label className="form-label" htmlFor="reg-confirm">
                Confirm Password
              </label>
              <div className="input-with-action">
                <input
                  id="reg-confirm"
                  className="form-input"
                  type={showConfirm ? 'text' : 'password'}
                  required
                  placeholder="Re-enter your password"
                  value={form.confirmPassword}
                  onChange={(e) => setForm((p) => ({ ...p, confirmPassword: e.target.value }))}
                />
                <button
                  type="button"
                  className="input-icon-btn"
                  onClick={() => setShowConfirm((prev) => !prev)}
                  aria-label={showConfirm ? 'Hide confirm password' : 'Show confirm password'}
                >
                  {showConfirm ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
              </div>
              {form.confirmPassword && !passwordsMatch ? (
                <span className="field-error">Passwords do not match</span>
              ) : null}
              {passwordsMatch ? (
                <span className="field-success">Passwords match</span>
              ) : null}
            </div>

            <Button type="submit" variant="primary" size="lg" disabled={submitting}>
              <UserPlus size={18} />
              <span>{submitting ? 'Creating Account...' : 'Create Account'}</span>
            </Button>
          </form>

          <div className="auth-footer-links">
            <span>Already have an account?</span>
            <Link to="/login">Sign In</Link>
          </div>
        </div>
      </div>
    </div>
  );
}
