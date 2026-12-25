import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { Eye, EyeOff, ShieldCheck } from 'lucide-react';
import { authService } from '../services/authService';
import { Button } from '../components/common/Button';
import { LoadingSpinner } from '../components/common/LoadingSpinner';
import FolkIcon from '../components/common/FolkIcon';
import './AuthPages.css';

export function ResetPasswordPage({ showToast }) {
  const navigate = useNavigate();
  const { token: paramToken } = useParams();
  const [searchParams] = useSearchParams();
  const token = paramToken || searchParams.get('token') || '';

  const [verifying, setVerifying] = useState(true);
  const [tokenValid, setTokenValid] = useState(false);
  const [verifiedEmail, setVerifiedEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    let active = true;
    if (!token) {
      setVerifying(false);
      setTokenValid(false);
      setError('Missing password reset token.');
      return undefined;
    }

    authService
      .verifyResetToken(token)
      .then((res) => {
        if (!active) return;
        setTokenValid(true);
        setVerifiedEmail(res.email || '');
      })
      .catch((err) => {
        if (!active) return;
        setTokenValid(false);
        setError(err.message || 'Reset link is invalid or expired.');
      })
      .finally(() => {
        if (active) setVerifying(false);
      });

    return () => {
      active = false;
    };
  }, [token]);

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');

    if (
      password.length < 8 ||
      !/[A-Z]/.test(password) ||
      !/[a-z]/.test(password) ||
      !/[0-9]/.test(password)
    ) {
      setError(
        'Password must be at least 8 characters and include uppercase, lowercase, and a number.'
      );
      return;
    }
    if (password !== confirmPassword) {
      setError('New password and confirmation do not match.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await authService.resetPassword(token, { password, confirmPassword });
      if (showToast) {
        showToast(res.message || 'Password reset complete!', 'success');
      }
      navigate('/login', {
        replace: true,
        state: { registeredEmail: verifiedEmail },
      });
    } catch (err) {
      setError(err.message || 'Unable to reset password.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="auth-page">
      <div className="auth-shell">
        <div className="auth-shell__banner">
          <div className="auth-shell__emblem" aria-hidden="true">
            <FolkIcon name="mandala" size={24} />
          </div>
          <div>
            <h1>Set New Password</h1>
            <p>{verifiedEmail ? `Resetting password for ${verifiedEmail}` : 'Verify reset link'}</p>
          </div>
        </div>

        <div className="auth-shell__body">
          {verifying ? (
            <LoadingSpinner label="Verifying reset link..." />
          ) : !tokenValid ? (
            <div className="stack-md">
              <div className="error-banner">{error}</div>
              <Link to="/forgot-password">
                <Button variant="primary">Request New Reset Link</Button>
              </Link>
            </div>
          ) : (
            <form className="stack-md" onSubmit={handleSubmit} noValidate>
              {error ? <div className="error-banner">{error}</div> : null}

              <div className="form-field">
                <label className="form-label" htmlFor="reset-password">
                  New Password
                </label>
                <div className="input-with-action">
                  <input
                    id="reset-password"
                    className="form-input"
                    type={showPassword ? 'text' : 'password'}
                    required
                    placeholder="Minimum 8 chars, upper, lower, number"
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

              <div className="form-field">
                <label className="form-label" htmlFor="reset-confirm">
                  Confirm New Password
                </label>
                <div className="input-with-action">
                  <input
                    id="reset-confirm"
                    className="form-input"
                    type={showConfirm ? 'text' : 'password'}
                    required
                    placeholder="Re-enter new password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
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
              </div>

              <Button type="submit" variant="primary" size="lg" disabled={submitting}>
                <ShieldCheck size={18} />
                <span>{submitting ? 'Updating Password...' : 'Reset Password'}</span>
              </Button>
            </form>
          )}

          <div className="auth-footer-links">
            <Link to="/login">Back to Sign In</Link>
            <Link to="/register">Create Account</Link>
          </div>
        </div>
      </div>
    </div>
  );
}
