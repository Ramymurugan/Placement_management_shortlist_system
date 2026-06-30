import React, { useEffect, useState } from 'react';
import { api } from '../services/api';
import { User, Check, ShieldAlert, Cpu } from 'lucide-react';

export default function ProfileView({ onProfileUpdate }) {
  const [activeTab, setActiveTab] = useState('profile');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');

  // Password fields
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');



  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');

  const loadData = async () => {
    const prof = await api.getProfile();
    setFullName(prof.fullName || '');
    setEmail(prof.email || '');
    setPhoneNumber(prof.phoneNumber || '');
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    setError('');
    
    const updated = { fullName, email, phoneNumber };
    await api.saveProfile(updated);
    
    if (onProfileUpdate) onProfileUpdate(updated);
    
    setSuccess('Profile updated successfully!');
    setTimeout(() => setSuccess(''), 3000);
  };

  const handleChangePassword = (e) => {
    e.preventDefault();
    setError('');
    
    if (newPassword !== confirmPassword) {
      setError('New passwords do not match');
      return;
    }

    setSuccess('Password updated successfully!');
    setCurrentPassword('');
    setNewPassword('');
    setConfirmPassword('');
    setTimeout(() => setSuccess(''), 3000);
  };



  return (
    <div className="view-container">
      {/* Category Tabs */}
      <div className="tab-list">
        <button
          className={`tab-btn ${activeTab === 'profile' ? 'active' : ''}`}
          onClick={() => setActiveTab('profile')}
        >
          Profile Settings
        </button>
        <button
          className={`tab-btn ${activeTab === 'security' ? 'active' : ''}`}
          onClick={() => setActiveTab('security')}
        >
          Change Password
        </button>

      </div>

      {success && (
        <div className="alert-success" style={{ margin: '0 0 16px' }}>
          <Check size={16} />
          <span>{success}</span>
        </div>
      )}

      {error && (
        <div className="alert-error" style={{ margin: '0 0 16px' }}>
          <ShieldAlert size={16} />
          <span>{error}</span>
        </div>
      )}

      {/* Main card panels */}
      <div className="card-panel settings-panel-grid">
        {activeTab === 'profile' && (
          <div className="profile-settings-layout">
            <div className="avatar-upload-section">
              <div className="avatar-preview">
                <User size={48} color="#fff" />
              </div>
              <button className="btn btn-secondary" style={{ padding: '6px 12px', fontSize: '11px' }}>
                Change Avatar
              </button>
            </div>

            <form onSubmit={handleUpdateProfile} className="settings-form">
              <div className="form-group">
                <label className="form-label">Full Name</label>
                <input
                  type="text"
                  className="form-control"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">Email Address</label>
                <input
                  type="email"
                  className="form-control"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">Phone Number</label>
                <input
                  type="tel"
                  className="form-control"
                  value={phoneNumber}
                  onChange={(e) => setPhoneNumber(e.target.value)}
                  required
                />
              </div>

              <button type="submit" className="btn btn-primary" style={{ width: 'fit-content', marginTop: '12px' }}>
                Update Profile
              </button>
            </form>
          </div>
        )}

        {activeTab === 'security' && (
          <form onSubmit={handleChangePassword} className="settings-form" style={{ maxWidth: '400px' }}>
            <div className="form-group">
              <label className="form-label">Current Password</label>
              <input
                type="password"
                className="form-control"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">New Password</label>
              <input
                type="password"
                className="form-control"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">Confirm New Password</label>
              <input
                type="password"
                className="form-control"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
              />
            </div>

            <button type="submit" className="btn btn-primary" style={{ width: 'fit-content', marginTop: '12px' }}>
              Update Password
            </button>
          </form>
        )}


      </div>

      <style>{`
        .settings-panel-grid {
          padding: 24px;
        }

        .profile-settings-layout {
          display: flex;
          gap: 30px;
          flex-wrap: wrap;
        }

        .avatar-upload-section {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 12px;
          min-width: 140px;
        }

        .avatar-preview {
          width: 90px;
          height: 90px;
          border-radius: var(--radius-circle);
          background: linear-gradient(135deg, var(--primary), #2dd4bf);
          display: flex;
          align-items: center;
          justify-content: center;
          box-shadow: var(--shadow-md);
        }

        .settings-form {
          flex: 1;
          min-width: 280px;
          display: flex;
          flex-direction: column;
          gap: 14px;
        }

        .alert-error {
          background-color: var(--color-rejected-bg);
          color: var(--color-rejected);
          border: 1px solid rgba(239, 68, 68, 0.15);
          padding: 10px 14px;
          border-radius: var(--radius-sm);
          display: flex;
          align-items: center;
          gap: 8px;
          font-weight: 600;
          font-size: 13px;
        }

        /* Integration tab options */
        .api-desc-header {
          display: flex;
          align-items: center;
          gap: 14px;
          border-bottom: 1px solid var(--border);
          padding-bottom: 16px;
          margin-bottom: 20px;
        }

        .api-desc-txt h4 {
          font-size: 16px;
          font-weight: 700;
        }

        .api-desc-txt p {
          font-size: 13px;
          color: var(--text-muted);
        }

        .integration-options-flex {
          display: flex;
          flex-direction: column;
          gap: 14px;
        }

        .mode-option-card {
          border: 1px solid var(--border);
          border-radius: var(--radius-md);
          background-color: var(--bg-app);
          padding: 18px;
          text-align: left;
          cursor: pointer;
          display: flex;
          flex-direction: column;
          gap: 6px;
          transition: var(--transition);
          width: 100%;
        }

        .mode-option-card:hover {
          border-color: var(--primary);
        }

        .mode-option-card.active {
          border-color: var(--primary);
          background-color: rgba(var(--primary-rgb), 0.03);
          box-shadow: 0 0 0 2px var(--primary);
        }

        .mode-title {
          font-size: 14px;
          font-weight: 700;
          color: var(--text-main);
        }

        .mode-desc {
          font-size: 12px;
          color: var(--text-muted);
          line-height: 1.5;
        }
      `}</style>
    </div>
  );
}
