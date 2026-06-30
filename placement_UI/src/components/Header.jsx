import React, { useState } from 'react';
import { Search, Bell, ChevronDown, User, LogOut, Settings } from 'lucide-react';

export default function Header({ activeView, profile, onNavigate, onLogout }) {
  const [showDropdown, setShowDropdown] = useState(false);

  const getViewTitle = () => {
    switch (activeView) {
      case 'dashboard': return 'Dashboard';
      case 'students': return 'Students Management';
      case 'departments': return 'Departments';
      case 'batches': return 'Training Batches';
      case 'attendance': return 'Mark Attendance';
      case 'performance': return 'Student Performance';
      case 'companies': return 'Companies & Recruiting';
      case 'drives': return 'Placement Drives';
      case 'shortlist': return 'Eligible Shortlists';
      case 'applications': return 'Recruitment Pipelines';
      case 'placement_status': return 'Placement Outcomes';
      case 'offers': return 'Letter of Offers';
      case 'reports': return 'Analytics & Reports';
      case 'profile': return 'Profile Settings';
      default: return 'Placement System';
    }
  };

  return (
    <header className="header-container">
      <div className="header-left">
        <h1 className="header-title">{getViewTitle()}</h1>
      </div>

      <div className="header-right">
        <div className="header-search">
          <Search size={18} className="search-icon" />
          <input type="text" placeholder="Search anything..." className="search-bar" />
        </div>

        <button className="icon-btn" onClick={() => onNavigate('dashboard')} title="Notifications">
          <Bell size={18} />
          <span className="badge-indicator">5</span>
        </button>

        <div className="profile-wrapper">
          <button className="profile-btn" onClick={() => setShowDropdown(!showDropdown)}>
            <div className="profile-avatar">
              <User size={18} color="#fff" />
            </div>
            <div className="profile-info">
              <span className="profile-name">{profile?.fullName || 'Placement Officer'}</span>
              <span className="profile-role">Placement Officer</span>
            </div>
            <ChevronDown size={14} className={`arrow-icon ${showDropdown ? 'open' : ''}`} />
          </button>

          {showDropdown && (
            <>
              <div className="dropdown-overlay" onClick={() => setShowDropdown(false)} />
              <div className="profile-dropdown">
                <button className="dropdown-item" onClick={() => { onNavigate('profile'); setShowDropdown(false); }}>
                  <Settings size={16} />
                  <span>My Settings</span>
                </button>
                <div className="dropdown-divider" />
                <button className="dropdown-item logout-item" onClick={() => { onLogout(); setShowDropdown(false); }}>
                  <LogOut size={16} />
                  <span>Sign Out</span>
                </button>
              </div>
            </>
          )}
        </div>
      </div>

      <style>{`
        .header-container {
          height: 70px;
          background-color: var(--bg-card);
          border-bottom: 1px solid var(--border);
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 0 24px;
          position: sticky;
          top: 0;
          z-index: 40;
          transition: background-color 0.3s ease;
        }

        .header-title {
          font-size: 20px;
          font-weight: 700;
          letter-spacing: -0.5px;
          color: var(--text-main);
        }

        .header-right {
          display: flex;
          align-items: center;
          gap: 20px;
        }

        .header-search {
          position: relative;
          display: flex;
          align-items: center;
        }

        .search-bar {
          width: 220px;
          padding: 8px 12px 8px 36px;
          font-size: 13px;
          border-radius: var(--radius-sm);
          border: 1px solid var(--border);
          background-color: var(--bg-app);
          color: var(--text-main);
          outline: none;
          transition: var(--transition);
        }

        .search-bar:focus {
          width: 280px;
          border-color: var(--primary);
        }

        .search-icon {
          position: absolute;
          left: 10px;
          color: var(--text-light);
        }

        .icon-btn {
          background: none;
          border: none;
          cursor: pointer;
          color: var(--text-muted);
          width: 36px;
          height: 36px;
          border-radius: var(--radius-sm);
          display: flex;
          align-items: center;
          justify-content: center;
          position: relative;
          transition: var(--transition);
        }

        .icon-btn:hover {
          background-color: var(--bg-app);
          color: var(--primary);
        }

        .badge-indicator {
          position: absolute;
          top: 4px;
          right: 4px;
          background-color: var(--color-rejected);
          color: #fff;
          font-size: 9px;
          font-weight: 800;
          width: 15px;
          height: 15px;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          border: 2px solid var(--bg-card);
        }

        .profile-wrapper {
          position: relative;
        }

        .profile-btn {
          background: none;
          border: none;
          cursor: pointer;
          display: flex;
          align-items: center;
          gap: 10px;
          padding: 4px 8px;
          border-radius: var(--radius-sm);
          transition: var(--transition);
        }

        .profile-btn:hover {
          background-color: var(--bg-app);
        }

        .profile-avatar {
          width: 32px;
          height: 32px;
          border-radius: var(--radius-circle);
          background: linear-gradient(135deg, var(--primary), #2dd4bf);
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .profile-info {
          display: flex;
          flex-direction: column;
          align-items: flex-start;
          text-align: left;
        }

        .profile-name {
          font-size: 13px;
          font-weight: 600;
          color: var(--text-main);
          line-height: 1.2;
        }

        .profile-role {
          font-size: 10px;
          color: var(--text-muted);
        }

        .arrow-icon {
          color: var(--text-muted);
          transition: var(--transition);
        }

        .arrow-icon.open {
          transform: rotate(180deg);
        }

        .profile-dropdown {
          position: absolute;
          right: 0;
          top: calc(100% + 8px);
          background-color: var(--bg-card);
          border: 1px solid var(--border);
          border-radius: var(--radius-sm);
          box-shadow: var(--shadow-lg);
          padding: 6px;
          min-width: 160px;
          z-index: 100;
          display: flex;
          flex-direction: column;
          gap: 2px;
          animation: slideUp 0.15s ease-out;
        }

        .dropdown-overlay {
          position: fixed;
          top: 0;
          left: 0;
          width: 100vw;
          height: 100vh;
          z-index: 95;
        }

        .dropdown-item {
          display: flex;
          align-items: center;
          gap: 10px;
          padding: 8px 12px;
          font-size: 13px;
          font-weight: 500;
          color: var(--text-main);
          background: none;
          border: none;
          cursor: pointer;
          width: 100%;
          text-align: left;
          border-radius: 4px;
          transition: var(--transition);
        }

        .dropdown-item:hover {
          background-color: var(--bg-app);
          color: var(--primary);
        }

        .dropdown-divider {
          height: 1px;
          background-color: var(--border);
          margin: 4px 0;
        }

        .logout-item {
          color: var(--color-rejected);
        }

        .logout-item:hover {
          background-color: var(--color-rejected-bg);
          color: var(--color-rejected);
        }

        @media (max-width: 768px) {
          .header-search {
            display: none;
          }
        }
      `}</style>
    </header>
  );
}
