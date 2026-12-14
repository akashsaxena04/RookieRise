import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import './AuthPage.css';

function ArrowUpRightIcon() {
  return (
    <svg className="w-4 h-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 19.5l15-15m0 0H8.25m11.25 0v11.25" />
    </svg>
  );
}

function CheckIcon() {
  return (
    <svg className="w-4 h-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
    </svg>
  );
}

function AuthBackdrop() {
  return (
    <div className="auth-bg" aria-hidden="true">
      <div className="auth-bg-grid" />
      <div className="auth-bg-glow auth-bg-glow--1" />
      <div className="auth-bg-glow auth-bg-glow--2" />
      <div className="auth-bg-glow auth-bg-glow--3" />
      <div className="auth-bg-glow auth-bg-glow--4" />
      {Array.from({ length: 8 }, (_, index) => (
        <div key={`square-${index}`} className={`auth-bg-square auth-bg-square--${index + 1}`} />
      ))}
      {Array.from({ length: 4 }, (_, index) => (
        <div key={`line-${index}`} className={`auth-bg-line auth-bg-line--${index + 1}`} />
      ))}
    </div>
  );
}

function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { login, loading, error, clearError } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [localError, setLocalError] = useState('');

  const returnTo = location.state?.returnTo || '/jobs';

  useEffect(() => {
    clearError();
  }, [clearError]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLocalError('');

    if (!email || !password) {
      setLocalError('Please fill in all fields');
      return;
    }

    const result = await login(email, password);
    if (result.success) {
      navigate(returnTo);
    } else {
      setLocalError(result.error || 'Login failed');
    }
  };

  const handleDemoLogin = async (demoEmail, demoPassword) => {
    setLocalError('');
    setEmail(demoEmail);
    setPassword(demoPassword);

    const result = await login(demoEmail, demoPassword);
    if (result.success) {
      navigate(returnTo);
    } else {
      setLocalError(result.error || 'Login failed');
    }
  };

  return (
    <div className="auth-page is-login">
      <AuthBackdrop />

      <div className="auth-card auth-card--login">
        {/* Left: Form Panel */}
        <div className="auth-panel auth-panel--forms">
          <div className="auth-form-content">
            <p className="auth-form-kicker">GOOD TO SEE YOU AGAIN</p>
            <h1 className="auth-form-title">Sign in.</h1>
            <p className="auth-form-subtitle">
              Pick up where your career search left off.
            </p>

            {(error || localError) && (
              <div className="auth-message auth-message--error mb-4" role="alert">
                {error || localError}
              </div>
            )}

            <form onSubmit={handleSubmit} className="auth-form" noValidate>
              <label className="auth-field" htmlFor="email">
                <span className="auth-label">Email address</span>
                <input
                  className="auth-input"
                  type="email"
                  id="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  autoComplete="email"
                  disabled={loading}
                />
              </label>

              <label className="auth-field" htmlFor="password">
                <span className="auth-label">Password</span>
                <span className="auth-password-wrap">
                  <input
                    className="auth-input"
                    type={showPassword ? 'text' : 'password'}
                    id="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    autoComplete="current-password"
                    disabled={loading}
                  />
                  <button
                    type="button"
                    className="auth-password-toggle"
                    onClick={() => setShowPassword((prev) => !prev)}
                  >
                    {showPassword ? 'Hide' : 'Show'}
                  </button>
                </span>
              </label>

              <div className="auth-form-options">
                <span className="text-xs text-text-muted">Stay connected with hiring teams</span>
                <Link to="/forgot-password" className="auth-text-link">
                  Forgot password?
                </Link>
              </div>

              <button type="submit" className="auth-submit-btn" disabled={loading}>
                <span>{loading ? 'Signing in...' : 'Sign in'}</span>
                <ArrowUpRightIcon />
              </button>
            </form>

            <div className="auth-demo-box">
              <p className="auth-demo-label">Quick Demo Access</p>
              <div className="auth-demo-grid">
                <button
                  type="button"
                  disabled={loading}
                  onClick={() => handleDemoLogin('john@example.com', 'password123')}
                  className="auth-demo-btn"
                >
                  Rookie Demo
                </button>
                <button
                  type="button"
                  disabled={loading}
                  onClick={() => handleDemoLogin('recruiter@tech.com', 'password123')}
                  className="auth-demo-btn"
                >
                  Recruiter Demo
                </button>
              </div>
            </div>

            <div className="auth-toggle-link">
              <p>
                New to RookieRise?{' '}
                <Link to="/register" className="auth-toggle-btn">
                  Create an account
                </Link>
              </p>
            </div>
          </div>
        </div>

        {/* Right: Welcome Panel */}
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
                <p className="auth-eyebrow">YOUR NEXT CHAPTER STARTS HERE</p>
                <h2 className="auth-welcome-heading">
                  Welcome
                  <br />
                  <span className="auth-welcome-highlight">back.</span>
                </h2>
                <p className="auth-welcome-desc">
                  Discover vetted entry-level roles, compare your resume skills, and message recruiters directly.
                </p>
              </div>

              <div className="auth-stats">
                <div className="auth-stat-item">
                  <span className="auth-stat-icon">
                    <CheckIcon />
                  </span>
                  <div className="auth-stat-content">
                    <strong>Transparent skill matching</strong>
                    <span>See how your skills align before you apply.</span>
                  </div>
                </div>
                <div className="auth-stat-item">
                  <span className="auth-stat-icon">
                    <ArrowUpRightIcon />
                  </span>
                  <div className="auth-stat-content">
                    <strong>Direct recruiter messaging</strong>
                    <span>Skip the black hole and chat in real time.</span>
                  </div>
                </div>
              </div>

              <div className="auth-welcome-footer">
                <p>Entry-level hiring built for clarity, not guesswork.</p>
              </div>
            </div>
          </div>
        </div>

        <div className="auth-divider" aria-hidden="true" />
      </div>
    </div>
  );
}

export default LoginPage;
