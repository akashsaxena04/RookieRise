import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import './AuthPage.css';

function LoginPage() {
  const navigate = useNavigate();
  const { login, loading, error, clearError } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [localError, setLocalError] = useState('');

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
      navigate('/jobs');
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
      navigate('/jobs');
    } else {
      setLocalError(result.error || 'Login failed');
    }
  };

  return (
    <div className="auth-page dark:bg-slate-900 transition-colors duration-300 min-h-screen">
      <div className="auth-container dark:bg-slate-800 dark:border-slate-700">
        <div className="auth-form-wrapper dark:bg-slate-800">
          <h1 className="dark:text-white">Sign In to RookieRise</h1>
          <p className="auth-subtitle dark:text-slate-400">Welcome back! Let's find you an amazing opportunity.</p>

          {(error || localError) && (
            <div className="error-message">
              {error || localError}
            </div>
          )}

          <form onSubmit={handleSubmit} className="auth-form">
            <div className="form-group">
              <label htmlFor="email" className="dark:text-slate-300">Email Address</label>
              <input
                type="email"
                id="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email"
                disabled={loading}
                className="dark:bg-slate-900 dark:border-slate-700 dark:text-white dark:focus:border-primary"
              />
            </div>

            <div className="form-group">
              <label htmlFor="password" className="dark:text-slate-300">Password</label>
              <input
                type="password"
                id="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                disabled={loading}
                className="dark:bg-slate-900 dark:border-slate-700 dark:text-white dark:focus:border-primary"
              />
            </div>

            <button
              type="submit"
              className="btn-submit dark:bg-primary dark:hover:bg-primary-dark"
              disabled={loading}
            >
              {loading ? 'Signing in...' : 'Sign In'}
            </button>
          </form>

          <div className="mt-6 pt-6 border-t border-slate-100 dark:border-slate-700 flex flex-col gap-3">
             <p className="text-center text-sm font-medium text-slate-500 dark:text-slate-400 mb-1">Quick Demo Access</p>
             <div className="flex flex-col sm:flex-row gap-3 justify-center">
                <button
                  type="button"
                  onClick={() => handleDemoLogin('john@example.com', 'password123')}
                  className="flex-1 py-2.5 bg-blue-50/50 hover:bg-blue-100 text-primary font-bold rounded-xl transition-colors text-sm border border-blue-100/50 dark:bg-primary/20 dark:hover:bg-primary/30 dark:text-blue-300 dark:border-primary/30"
                >
                  Rookie Demo
                </button>
                <button
                  type="button"
                  onClick={() => handleDemoLogin('recruiter@tech.com', 'password123')}
                  className="flex-1 py-2.5 bg-indigo-50/50 hover:bg-indigo-100 text-indigo-700 font-bold rounded-xl transition-colors text-sm border border-indigo-100/50 dark:bg-indigo-900/40 dark:hover:bg-indigo-900/60 dark:text-indigo-300 dark:border-indigo-800/50"
                >
                  Recruiter Demo
                </button>
             </div>
          </div>

          <p className="auth-footer">
            Don't have an account? <Link to="/register">Sign up here</Link>
          </p>
        </div>

        <div className="auth-hero">
          <div className="auth-hero-content">
            <h2>Your Career Starts Here</h2>
            <p>Join thousands of rookies who found their first job on RookieRise.</p>
            <ul>
              <li>✓ Easy application process</li>
              <li>✓ Direct recruiter messaging</li>
              <li>✓ Real-time notifications</li>
              <li>✓ Career support</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}

export default LoginPage;
