import React, { useState } from 'react';
import { api } from '../services/api';
import { Shield, Lock, User, AlertCircle, Award } from 'lucide-react';

export default function LoginView({ onLoginSuccess }) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(true);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const user = await api.login(username, password);
      // Success delay for smooth transition animation
      setTimeout(() => {
        setLoading(false);
        onLoginSuccess(user);
      }, 800);
    } catch (err) {
      setLoading(false);
      setError(err.message || 'Authentication failed');
    }
  };

  return (
    <div className="login-container">
      {/* Left Branding side */}
      <div className="login-left">
        <div className="logo-section">
          <Award size={36} color="var(--primary)" />
          <h2>Placement Portal</h2>
        </div>
        
        <div className="banner-content">
          <h1>Placement Management System</h1>
          <p>Streamline Placement, Maximize Opportunities. Seamlessly connect students, corporate sponsors, and placement statistics in one central platform.</p>
        </div>

        {/* Minimalist Graphic Illustration using pure CSS */}
        <div className="illust-wrapper">
          <div className="trophy-glow" />
          <div className="trophy-base">
            <div className="trophy-cup" />
            <div className="trophy-handle left" />
            <div className="trophy-handle right" />
            <div className="trophy-stand" />
          </div>
          <div className="student-shadows">
            <div className="shadow-person left" />
            <div className="shadow-person right" />
          </div>
        </div>

        <div className="branding-footer">
          <p>© 2026 Placement Management System. Empowering Careers.</p>
        </div>
      </div>

      {/* Right Login side */}
      <div className="login-right">
        <div className="login-card">
          <div className="card-header-desc">
            <h2>Welcome Back!</h2>
            <p>Sign in to continue to your dashboard</p>
          </div>

          {error && (
            <div className="login-error-alert">
              <AlertCircle size={16} />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="login-form">
            <div className="form-group">
              <label className="form-label" htmlFor="username">Username</label>
              <div className="input-with-icon">
                <User size={16} className="input-icon" />
                <input
                  type="text"
                  id="username"
                  className="form-control"
                  placeholder="Enter your username"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="password">Password</label>
              <div className="input-with-icon">
                <Lock size={16} className="input-icon" />
                <input
                  type="password"
                  id="password"
                  className="form-control"
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="form-options">
              <label className="checkbox-label">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                />
                <span>Remember me</span>
              </label>
              <a href="#forgot" className="forgot-pwd" onClick={(e) => e.preventDefault()}>
                Forgot Password?
              </a>
            </div>

            <button type="submit" className="btn btn-primary login-submit-btn" disabled={loading}>
              {loading ? (
                <div className="spinner-loader" />
              ) : (
                'Sign In'
              )}
            </button>
          </form>

          <div className="demo-credentials-badge">
            <p>🔑 Enter your database administrator or principal credentials to log in.</p>
          </div>
        </div>
      </div>

      <style>{`
        .login-container {
          display: flex;
          width: 100vw;
          height: 100vh;
          overflow: hidden;
          background-color: var(--bg-app);
        }

        .login-left {
          flex: 1.2;
          background: linear-gradient(135deg, #f0fdfa 0%, #e6fffa 50%, #ffffff 100%);
          display: flex;
          flex-direction: column;
          justify-content: space-between;
          padding: 48px;
          color: var(--text-main);
          position: relative;
          overflow: hidden;
          border-right: 1px solid var(--border);
        }

        .logo-section {
          display: flex;
          align-items: center;
          gap: 12px;
        }

        .logo-section h2 {
          color: var(--text-main);
          font-size: 18px;
          letter-spacing: -0.5px;
        }

        .banner-content {
          max-width: 480px;
          z-index: 10;
        }

        .banner-content h1 {
          color: var(--text-main);
          font-size: 38px;
          font-weight: 800;
          line-height: 1.15;
          margin-bottom: 16px;
          letter-spacing: -1px;
        }

        .banner-content p {
          color: var(--text-muted);
          font-size: 14px;
          line-height: 1.6;
        }

        .branding-footer p {
          color: var(--text-muted);
          font-size: 12px;
        }

        /* Illustration Styles */
        .illust-wrapper {
          position: relative;
          height: 200px;
          width: 100%;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          margin: 20px 0;
          z-index: 5;
        }

        .trophy-glow {
          position: absolute;
          width: 140px;
          height: 140px;
          background-color: rgba(var(--primary-rgb), 0.1);
          filter: blur(40px);
          border-radius: 50%;
        }

        .trophy-base {
          position: relative;
          display: flex;
          flex-direction: column;
          align-items: center;
          z-index: 2;
        }

        .trophy-cup {
          width: 60px;
          height: 50px;
          background-color: #f59e0b;
          border-radius: 0 0 30px 30px;
          position: relative;
        }

        .trophy-cup::before {
          content: '';
          position: absolute;
          top: -10px;
          left: 0;
          width: 60px;
          height: 10px;
          background-color: #fbbf24;
          border-radius: 4px;
        }

        .trophy-handle {
          position: absolute;
          border: 4px solid #f59e0b;
          width: 20px;
          height: 30px;
          border-radius: 50%;
          top: 0;
        }

        .trophy-handle.left {
          left: -15px;
          border-right: none;
        }

        .trophy-handle.right {
          right: -15px;
          border-left: none;
        }

        .trophy-stand {
          width: 24px;
          height: 16px;
          background-color: #d97706;
          margin-top: 4px;
          position: relative;
        }

        .trophy-stand::after {
          content: '';
          position: absolute;
          bottom: -8px;
          left: -12px;
          width: 48px;
          height: 8px;
          background-color: #b45309;
          border-radius: 2px;
        }

        .student-shadows {
          display: flex;
          gap: 70px;
          position: absolute;
          bottom: 20px;
          width: 100%;
          justify-content: center;
        }

        .shadow-person {
          width: 24px;
          height: 48px;
          background-color: rgba(var(--primary-rgb), 0.15);
          border-radius: 12px 12px 0 0;
          position: relative;
        }

        .shadow-person::after {
          content: '';
          position: absolute;
          top: -16px;
          left: 4px;
          width: 16px;
          height: 16px;
          border-radius: 50%;
          background-color: rgba(var(--primary-rgb), 0.15);
        }

        .shadow-person.left {
          transform: rotate(-10deg);
        }

        .shadow-person.right {
          transform: rotate(10deg);
        }

        /* Right panel styles */
        .login-right {
          flex: 1;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 24px;
          background-color: var(--bg-app);
        }

        .login-card {
          width: 100%;
          max-width: 400px;
          background-color: var(--bg-card);
          border: 1px solid var(--border);
          border-radius: var(--radius-lg);
          padding: 32px;
          box-shadow: var(--shadow-lg);
          display: flex;
          flex-direction: column;
          gap: 24px;
        }

        .card-header-desc h2 {
          font-size: 24px;
          font-weight: 700;
          margin-bottom: 6px;
        }

        .card-header-desc p {
          font-size: 13px;
          color: var(--text-muted);
        }

        .login-error-alert {
          background-color: var(--color-rejected-bg);
          color: var(--color-rejected);
          padding: 10px 14px;
          border-radius: var(--radius-sm);
          font-size: 12px;
          font-weight: 600;
          display: flex;
          align-items: center;
          gap: 8px;
          border: 1px solid rgba(239, 68, 68, 0.15);
        }

        .login-form {
          display: flex;
          flex-direction: column;
          gap: 16px;
        }

        .input-with-icon {
          position: relative;
          display: flex;
          align-items: center;
        }

        .input-icon {
          position: absolute;
          left: 12px;
          color: var(--text-light);
        }

        .input-with-icon .form-control {
          padding-left: 38px;
        }

        .form-options {
          display: flex;
          justify-content: space-between;
          align-items: center;
          font-size: 12px;
        }

        .checkbox-label {
          display: flex;
          align-items: center;
          gap: 6px;
          cursor: pointer;
          color: var(--text-muted);
          font-weight: 500;
        }

        .forgot-pwd {
          color: var(--primary);
          text-decoration: none;
          font-weight: 600;
          transition: var(--transition);
        }

        .forgot-pwd:hover {
          color: var(--primary-hover);
        }

        .login-submit-btn {
          padding: 12px;
          font-size: 15px;
          margin-top: 8px;
        }

        .demo-credentials-badge {
          text-align: center;
          background-color: rgba(var(--primary-rgb), 0.04);
          padding: 10px;
          border-radius: var(--radius-sm);
          border: 1px dashed var(--border);
          font-size: 12px;
          color: var(--text-muted);
        }

        .spinner-loader {
          width: 20px;
          height: 20px;
          border: 3px solid rgba(255, 255, 255, 0.3);
          border-top-color: #fff;
          border-radius: 50%;
          animation: spin 0.6s linear infinite;
        }

        @keyframes spin {
          to { transform: rotate(360deg); }
        }

        @media (max-width: 800px) {
          .login-left {
            display: none;
          }
        }
      `}</style>
    </div>
  );
}
