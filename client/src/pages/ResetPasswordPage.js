import React, { useState } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { toast } from 'react-toastify';
import './AuthPage.css';

function ArrowUpRightIcon() {
  return (
    <svg className="w-4 h-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 19.5l15-15m0 0H8.25m11.25 0v11.25" />
    </svg>
  );
}

function ResetPasswordPage() {
  const { token } = useParams();
  const navigate = useNavigate();
  const { resetPassword, loading } = useAuth();

  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [localError, setLocalError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLocalError('');

    if (password.length < 6) {
      setLocalError('Password must be at least 6 characters');
      return;
    }

    if (password !== confirmPassword) {
      setLocalError('Passwords do not match');
      return;
    }

    const result = await resetPassword(token, password);

    if (result.success) {
      toast.success('Password reset successful! Please log in.');
      navigate('/login');
    } else {
      setLocalError(result.error || 'Failed to reset password.');
    }
  };

  return (
    <div className="auth-page is-login">
      <div className="auth-bg" aria-hidden="true">
        <div className="auth-bg-grid" />
        <div className="auth-bg-glow auth-bg-glow--1" />
        <div className="auth-bg-glow auth-bg-glow--2" />
      </div>

      <div className="auth-card auth-card--login">
        <div className="auth-panel auth-panel--forms">
          <div className="auth-form-content">
            <p className="auth-form-kicker">SECURITY UPDATE</p>
            <h1 className="auth-form-title">Reset password.</h1>
            <p className="auth-form-subtitle">Choose a new, secure password for your account.</p>

            {localError && (
              <div className="auth-message auth-message--error mb-4" role="alert">
                {localError}
              </div>
            )}

            <form onSubmit={handleSubmit} className="auth-form">
              <label className="auth-field" htmlFor="password">
                <span className="auth-label">New Password</span>
                <input
                  className="auth-input"
                  type="password"
                  id="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="At least 6 characters"
                  disabled={loading}
                  required
                />
              </label>

              <label className="auth-field" htmlFor="confirmPassword">
                <span className="auth-label">Confirm New Password</span>
                <input
                  className="auth-input"
                  type="password"
                  id="confirmPassword"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Confirm your new password"
                  disabled={loading}
                  required
                />
              </label>

              <button type="submit" className="auth-submit-btn" disabled={loading}>
                <span>{loading ? 'Resetting...' : 'Reset Password'}</span>
                <ArrowUpRightIcon />
              </button>
            </form>

            <div className="auth-toggle-link">
              <p>
                <Link to="/login" className="auth-toggle-btn">
                  Back to Sign In
                </Link>
              </p>
            </div>
          </div>
        </div>

        <div className="auth-panel auth-panel--welcome">
          <div className="auth-welcome-panel">
            <div className="auth-welcome-content">
              <Link to="/" className="auth-brand">
                <span className="auth-brand-mark">R</span>
                <span>
                  Rookie<span className="auth-brand-highlight">Rise</span>
                </span>
              </Link>

              <div>
                <p className="auth-eyebrow">NEW CREDENTIALS</p>
                <h2 className="auth-welcome-heading">
                  Back to
                  <br />
                  <span className="auth-welcome-highlight">building.</span>
                </h2>
                <p className="auth-welcome-desc">
                  Set a strong password and return to your RookieRise workspace.
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="auth-divider" aria-hidden="true" />
      </div>
    </div>
  );
}

export default ResetPasswordPage;
