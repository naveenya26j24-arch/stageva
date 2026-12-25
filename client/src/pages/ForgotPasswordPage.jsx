import { useState } from 'react';
import { Link } from 'react-router-dom';
import { KeyRound, Mail, ArrowRight } from 'lucide-react';
import { authService } from '../services/authService';
import { Button } from '../components/common/Button';
import FolkIcon from '../components/common/FolkIcon';
import './AuthPages.css';

export function ForgotPasswordPage({ showToast }) {
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [result, setResult] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    setResult(null);

    const normalized = email.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalized)) {
      setError('Please enter a valid email address.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await authService.forgotPassword(normalized);
      setResult(res);
      if (showToast) {
        showToast('Password recovery instructions generated.', 'success');
      }
    } catch (err) {
      setError(err.message || 'Unable to process password reset request.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="auth-page">
      <div className="auth-shell">
        <div className="auth-shell__banner">
          <div className="auth-shell__emblem" aria-hidden="true">
            <FolkIcon name="lotus" size={24} />
          </div>
          <div>
            <h1>Recover Password</h1>
            <p>Verify your email to generate a secure password reset link.</p>
          </div>
        </div>

        <div className="auth-shell__body">
          <form className="stack-md" onSubmit={handleSubmit} noValidate>
            {error ? <div className="error-banner">{error}</div> : null}

            {result ? (
              <div
                className="stack-sm"
                style={{
                  padding: '14px 16px',
                  borderRadius: 12,
                  background: 'var(--success-soft)',
                  color: 'var(--success)',
                }}
              >
                <strong>{result.message}</strong>
                {result.resetPath ? (
                  <Link
                    to={result.resetPath}
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 6,
                      fontWeight: 700,
                      textDecoration: 'underline',
                    }}
                  >
                    <span>Open Secure Password Reset Link</span>
                    <ArrowRight size={15} />
                  </Link>
                ) : null}
              </div>
            ) : null}

            <div className="form-field">
              <label className="form-label" htmlFor="forgot-email">
                Registered Email Address
              </label>
              <input
                id="forgot-email"
                className="form-input"
                type="email"
                required
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>

            <Button type="submit" variant="primary" size="lg" disabled={submitting}>
              <Mail size={18} />
              <span>{submitting ? 'Sending Reset Link...' : 'Send Reset Link'}</span>
            </Button>
          </form>

          <div className="auth-footer-links">
            <Link to="/login" style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
              <KeyRound size={14} /> Back to Sign In
            </Link>
            <Link to="/register">Create New Account</Link>
          </div>
        </div>
      </div>
    </div>
  );
}
