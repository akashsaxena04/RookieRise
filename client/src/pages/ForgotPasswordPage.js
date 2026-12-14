import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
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

function CheckIcon() {
  return (
    <svg className="w-4 h-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
    </svg>
  );
}

function ForgotPasswordPage() {
  const navigate = useNavigate();
  const { sendResetOtp, verifyResetOtp, resetPasswordWithOtp, loading } = useAuth();

  const [step, setStep] = useState('email'); // 'email' | 'otp' | 'password'
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [localError, setLocalError] = useState('');
  const [resendCooldown, setResendCooldown] = useState(0);

  useEffect(() => {
    if (resendCooldown <= 0) return;
    const timer = setInterval(() => {
      setResendCooldown((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [resendCooldown]);

  const handleSendOtp = async (e) => {
    e?.preventDefault();
    setLocalError('');
    if (!email.trim()) {
      setLocalError('Please enter your email address.');
      return;
    }

    const result = await sendResetOtp(email.trim());
    if (result.success) {
      toast.success('6-digit OTP sent to your email.');
      setResendCooldown(result.resendAfter || 60);
      setStep('otp');
    } else {
      setLocalError(result.error || result.message || 'Unable to send OTP.');
    }
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    setLocalError('');
    const cleanedOtp = otp.replace(/\D/g, '');
    if (cleanedOtp.length !== 6) {
      setLocalError('Please enter the 6-digit OTP sent to your email.');
      return;
    }

    const result = await verifyResetOtp(email.trim(), cleanedOtp);
    if (result.success) {
      toast.success('OTP verified! Choose your new password.');
      setStep('password');
    } else {
      setLocalError(result.error || result.message || 'Invalid or expired OTP.');
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    setLocalError('');

    if (password.length < 6) {
      setLocalError('Password must be at least 6 characters.');
      return;
    }
    if (password !== confirmPassword) {
      setLocalError('Passwords do not match.');
      return;
    }

    const result = await resetPasswordWithOtp(email.trim(), otp.replace(/\D/g, ''), password);
    if (result.success) {
      toast.success('Password reset successful! Please sign in.');
      navigate('/login');
    } else {
      setLocalError(result.error || result.message || 'Failed to reset password.');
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
            <p className="auth-form-kicker">
              {step === 'email'
                ? 'STEP 1 OF 3 · EMAIL OTP'
                : step === 'otp'
                ? 'STEP 2 OF 3 · VERIFY CODE'
                : 'STEP 3 OF 3 · NEW PASSWORD'}
            </p>
            <h1 className="auth-form-title">
              {step === 'email'
                ? 'Forgot password?'
                : step === 'otp'
                ? 'Enter OTP code.'
                : 'Set new password.'}
            </h1>
            <p className="auth-form-subtitle">
              {step === 'email'
                ? "Enter your account email and we'll send a 6-digit verification code via Gmail."
                : step === 'otp'
                ? `We sent a 6-digit code to ${email}. It expires in 10 minutes.`
                : 'Create a strong new password for your RookieRise account.'}
            </p>

            {localError && (
              <div className="auth-message auth-message--error mb-4" role="alert">
                {localError}
              </div>
            )}

            {step === 'email' && (
              <form onSubmit={handleSendOtp} className="auth-form">
                <label className="auth-field" htmlFor="email">
                  <span className="auth-label">Email Address</span>
                  <input
                    className="auth-input"
                    type="email"
                    id="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@gmail.com"
                    disabled={loading}
                    required
                  />
                </label>

                <button type="submit" className="auth-submit-btn" disabled={loading || !email}>
                  <span>{loading ? 'Sending OTP...' : 'Send 6-Digit OTP'}</span>
                  <ArrowUpRightIcon />
                </button>
              </form>
            )}

            {step === 'otp' && (
              <form onSubmit={handleVerifyOtp} className="auth-form">
                <label className="auth-field" htmlFor="otp">
                  <span className="auth-label">6-Digit OTP</span>
                  <input
                    className="auth-input font-mono tracking-[0.35em] text-center text-base font-bold"
                    type="text"
                    inputMode="numeric"
                    maxLength={6}
                    id="otp"
                    value={otp}
                    onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                    placeholder="000000"
                    disabled={loading}
                    required
                  />
                </label>

                <div className="auth-form-options">
                  <button
                    type="button"
                    className="auth-text-link"
                    onClick={() => {
                      setStep('email');
                      setOtp('');
                      setLocalError('');
                    }}
                  >
                    Change email
                  </button>

                  <button
                    type="button"
                    className="auth-text-link"
                    disabled={loading || resendCooldown > 0}
                    onClick={handleSendOtp}
                  >
                    {resendCooldown > 0 ? `Resend in ${resendCooldown}s` : 'Resend OTP'}
                  </button>
                </div>

                <button type="submit" className="auth-submit-btn" disabled={loading || otp.length !== 6}>
                  <span>{loading ? 'Verifying...' : 'Verify OTP'}</span>
                  <ArrowUpRightIcon />
                </button>
              </form>
            )}

            {step === 'password' && (
              <form onSubmit={handleResetPassword} className="auth-form">
                <label className="auth-field" htmlFor="new-password">
                  <span className="auth-label">New Password</span>
                  <span className="auth-password-wrap">
                    <input
                      className="auth-input"
                      type={showPassword ? 'text' : 'password'}
                      id="new-password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="At least 6 characters"
                      disabled={loading}
                      required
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

                <label className="auth-field" htmlFor="confirm-new-password">
                  <span className="auth-label">Confirm Password</span>
                  <input
                    className="auth-input"
                    type={showPassword ? 'text' : 'password'}
                    id="confirm-new-password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Confirm your new password"
                    disabled={loading}
                    required
                  />
                </label>

                <button type="submit" className="auth-submit-btn" disabled={loading}>
                  <span>{loading ? 'Updating Password...' : 'Reset Password'}</span>
                  <ArrowUpRightIcon />
                </button>
              </form>
            )}

            <div className="auth-toggle-link">
              <p>
                Remember your password?{' '}
                <Link to="/login" className="auth-toggle-btn">
                  Sign in here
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
                <p className="auth-eyebrow">GMAIL OTP RECOVERY</p>
                <h2 className="auth-welcome-heading">
                  Recover your
                  <br />
                  <span className="auth-welcome-highlight">account.</span>
                </h2>
                <p className="auth-welcome-desc">
                  Verify your identity with a time-limited 6-digit OTP sent straight to your email inbox.
                </p>
              </div>

              <div className="auth-stats">
                <div className="auth-stat-item">
                  <span className="auth-stat-icon">
                    <CheckIcon />
                  </span>
                  <div className="auth-stat-content">
                    <strong>HMAC-hashed 6-digit OTP</strong>
                    <span>Expires in 10 minutes with brute-force attempt limits.</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="auth-divider" aria-hidden="true" />
      </div>
    </div>
  );
}

export default ForgotPasswordPage;
