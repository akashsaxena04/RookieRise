import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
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

function RegisterPage() {
  const navigate = useNavigate();
  const { register, loading, error, clearError } = useAuth();
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    confirmPassword: '',
    name: '',
    type: 'rookie',
    company: '',
    bio: '',
    location: '',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [localError, setLocalError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    clearError();
  }, [clearError]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLocalError('');
    setSuccess('');

    if (!formData.email || !formData.password || !formData.name) {
      setLocalError('Please fill in required fields');
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      setLocalError('Passwords do not match');
      return;
    }

    if (formData.password.length < 6) {
      setLocalError('Password must be at least 6 characters');
      return;
    }

    const registerData = {
      email: formData.email,
      password: formData.password,
      name: formData.name,
      type: formData.type,
      bio: formData.bio,
      location: formData.location,
      ...(formData.type === 'recruiter' && { company: formData.company }),
      ...(formData.type === 'rookie' && { skills: [], experience: 'Fresh Graduate' }),
    };

    const result = await register(registerData);
    if (result.success) {
      setSuccess('Account created successfully! Redirecting...');
      setTimeout(() => navigate('/jobs'), 1500);
    } else {
      setLocalError(result.error || 'Registration failed');
    }
  };

  const isRecruiter = formData.type === 'recruiter';

  return (
    <div className="auth-page is-register">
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

      <div className="auth-card auth-card--register">
        {/* Left: Welcome Panel */}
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
                <p className="auth-eyebrow">MAKE YOUR FIRST MOVE</p>
                <h2 className="auth-welcome-heading">
                  Start with
                  <br />
                  <span className="auth-welcome-highlight">confidence.</span>
                </h2>
                <p className="auth-welcome-desc">
                  {isRecruiter
                    ? 'Publish entry-level openings, review video pitches, and message candidates directly.'
                    : 'Discover vetted opportunities, parse your resume skills, and track every application.'}
                </p>
              </div>

              <div className="auth-stats">
                <div className="auth-stat-item">
                  <span className="auth-stat-icon">
                    <CheckIcon />
                  </span>
                  <div className="auth-stat-content">
                    <strong>{isRecruiter ? 'Skill-matched applicants' : 'For Rookies'}</strong>
                    <span>
                      {isRecruiter
                        ? 'See matched skills and pitches upfront.'
                        : 'Find your first job without five-year requirements.'}
                    </span>
                  </div>
                </div>
                <div className="auth-stat-item">
                  <span className="auth-stat-icon">
                    <ArrowUpRightIcon />
                  </span>
                  <div className="auth-stat-content">
                    <strong>{isRecruiter ? 'Direct pipeline control' : 'Real-time notifications'}</strong>
                    <span>
                      {isRecruiter
                        ? 'Shortlist and message candidates in one place.'
                        : 'Stay updated as recruiters review your profile.'}
                    </span>
                  </div>
                </div>
              </div>

              <div className="auth-welcome-footer">
                <p>Built for clarity between early-career talent and hiring teams.</p>

                <div className="auth-recruiter-cta">
                  <span className="auth-recruiter-label">
                    {isRecruiter ? 'LOOKING FOR ROLES?' : 'HIRING TALENT?'}
                  </span>
                  <button
                    type="button"
                    className="auth-recruiter-button"
                    onClick={() =>
                      setFormData((prev) => ({
                        ...prev,
                        type: isRecruiter ? 'rookie' : 'recruiter',
                      }))
                    }
                  >
                    <span>{isRecruiter ? 'Register as a rookie' : 'Register as a recruiter'}</span>
                    <ArrowUpRightIcon />
                  </button>
                  <span className="auth-recruiter-description">
                    {isRecruiter
                      ? 'Switch back to create a job-seeker profile.'
                      : 'Switch to post jobs and review entry-level applicants.'}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right: Registration Form */}
        <div className="auth-panel auth-panel--forms">
          <div className="auth-form-content">
            <p className="auth-form-kicker">
              {isRecruiter ? 'RECRUITER ONBOARDING' : 'ROOKIE ONBOARDING'}
            </p>
            <h1 className="auth-form-title">Create account.</h1>
            <p className="auth-form-subtitle">
              Start your journey on RookieRise today.
            </p>

            {(error || localError) && (
              <div className="auth-message auth-message--error mb-4" role="alert">
                {error || localError}
              </div>
            )}

            {success && (
              <div className="auth-message auth-message--success mb-4" role="status">
                {success}
              </div>
            )}

            <form onSubmit={handleSubmit} className="auth-form">
              <label className="auth-field" htmlFor="type">
                <span className="auth-label">Account Type</span>
                <select
                  id="type"
                  name="type"
                  value={formData.type}
                  onChange={handleChange}
                  disabled={loading}
                  className="auth-input"
                >
                  <option value="rookie">Rookie (Looking for jobs)</option>
                  <option value="recruiter">Recruiter (Hiring talent)</option>
                </select>
              </label>

              <div className="auth-field-row">
                <label className="auth-field" htmlFor="name">
                  <span className="auth-label">Full Name *</span>
                  <input
                    className="auth-input"
                    type="text"
                    id="name"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    placeholder="Your full name"
                    disabled={loading}
                    required
                  />
                </label>

                <label className="auth-field" htmlFor="location">
                  <span className="auth-label">Location</span>
                  <input
                    className="auth-input"
                    type="text"
                    id="location"
                    name="location"
                    value={formData.location}
                    onChange={handleChange}
                    placeholder="City, Country"
                    disabled={loading}
                  />
                </label>
              </div>

              <label className="auth-field" htmlFor="email">
                <span className="auth-label">Email Address *</span>
                <input
                  className="auth-input"
                  type="email"
                  id="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="you@example.com"
                  disabled={loading}
                  required
                />
              </label>

              {isRecruiter && (
                <label className="auth-field" htmlFor="company">
                  <span className="auth-label">Company Name</span>
                  <input
                    className="auth-input"
                    type="text"
                    id="company"
                    name="company"
                    value={formData.company}
                    onChange={handleChange}
                    placeholder="Your company name"
                    disabled={loading}
                  />
                </label>
              )}

              <div className="auth-field-row">
                <label className="auth-field" htmlFor="password">
                  <span className="auth-label">Password *</span>
                  <span className="auth-password-wrap">
                    <input
                      className="auth-input"
                      type={showPassword ? 'text' : 'password'}
                      id="password"
                      name="password"
                      value={formData.password}
                      onChange={handleChange}
                      placeholder="Min. 6 chars"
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

                <label className="auth-field" htmlFor="confirmPassword">
                  <span className="auth-label">Confirm Password *</span>
                  <input
                    className="auth-input"
                    type={showPassword ? 'text' : 'password'}
                    id="confirmPassword"
                    name="confirmPassword"
                    value={formData.confirmPassword}
                    onChange={handleChange}
                    placeholder="Confirm password"
                    disabled={loading}
                    required
                  />
                </label>
              </div>

              <label className="auth-field" htmlFor="bio">
                <span className="auth-label">Short Bio</span>
                <textarea
                  className="auth-input"
                  id="bio"
                  name="bio"
                  value={formData.bio}
                  onChange={handleChange}
                  placeholder="Tell us briefly about yourself or your team"
                  disabled={loading}
                  rows={2}
                />
              </label>

              <button type="submit" className="auth-submit-btn" disabled={loading}>
                <span>{loading ? 'Creating account...' : 'Create Account'}</span>
                <ArrowUpRightIcon />
              </button>
            </form>

            <div className="auth-toggle-link">
              <p>
                Already have an account?{' '}
                <Link to="/login" className="auth-toggle-btn">
                  Sign in here
                </Link>
              </p>
            </div>
          </div>
        </div>

        <div className="auth-divider" aria-hidden="true" />
      </div>
    </div>
  );
}

export default RegisterPage;
