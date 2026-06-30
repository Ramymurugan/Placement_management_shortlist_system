import React from 'react';
import { 
  LayoutDashboard, 
  Users, 
  GraduationCap, 
  BookOpen, 
  CalendarCheck, 
  BarChart3, 
  Building2, 
  Calendar, 
  ClipboardCheck, 
  FileSpreadsheet, 
  CheckSquare, 
  Award, 
  FileText, 
  Settings,
  LogOut
} from 'lucide-react';

const menuItems = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'students', label: 'Students', icon: Users },
  { id: 'departments', label: 'Departments', icon: GraduationCap },
  { id: 'batches', label: 'Training Batches', icon: BookOpen },
  { id: 'attendance', label: 'Attendance', icon: CalendarCheck },
  { id: 'performance', label: 'Performance', icon: BarChart3 },
  { id: 'companies', label: 'Companies', icon: Building2 },
  { id: 'drives', label: 'Placement Drives', icon: Calendar },
  { id: 'shortlist', label: 'Shortlist', icon: ClipboardCheck },
  { id: 'applications', label: 'Applications', icon: FileSpreadsheet },
  { id: 'placement_status', label: 'Placement Status', icon: CheckSquare },
  { id: 'offers', label: 'Offer History', icon: Award },
  { id: 'reports', label: 'Reports', icon: FileText },
  { id: 'profile', label: 'Settings', icon: Settings },
];

export default function Sidebar({ activeView, setActiveView, onLogout }) {
  return (
    <aside className="sidebar-container">
      <div className="sidebar-brand">
        <div className="brand-logo">
          <GraduationCap size={24} color="#fff" />
        </div>
        <div className="brand-text">
          <h2>Placement</h2>
          <p>Management System</p>
        </div>
      </div>

      <nav className="sidebar-menu">
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeView === item.id;
          return (
            <button
              key={item.id}
              className={`menu-item ${isActive ? 'active' : ''}`}
              onClick={() => setActiveView(item.id)}
            >
              <Icon size={18} className="menu-icon" />
              <span>{item.label}</span>
              {isActive && <div className="active-indicator" />}
            </button>
          );
        })}
      </nav>

      <div className="sidebar-footer">
        <button className="menu-item logout-btn" onClick={onLogout}>
          <LogOut size={18} className="menu-icon" />
          <span>Sign Out</span>
        </button>
      </div>

      <style>{`
        .sidebar-container {
          width: 260px;
          background-color: var(--bg-sidebar);
          color: var(--text-main);
          display: flex;
          flex-direction: column;
          height: 100vh;
          border-right: 1px solid var(--border);
          flex-shrink: 0;
          z-index: 50;
        }

        .sidebar-brand {
          padding: 24px;
          display: flex;
          align-items: center;
          gap: 12px;
          border-bottom: 1px solid var(--border);
        }

        .brand-logo {
          background: linear-gradient(135deg, var(--primary), #2dd4bf);
          width: 40px;
          height: 40px;
          border-radius: var(--radius-md);
          display: flex;
          align-items: center;
          justify-content: center;
          box-shadow: 0 4px 10px rgba(var(--primary-rgb), 0.3);
        }

        .brand-text h2 {
          color: var(--text-main);
          font-size: 16px;
          font-weight: 700;
          line-height: 1.2;
        }

        .brand-text p {
          color: var(--text-muted);
          font-size: 11px;
          font-weight: 500;
        }

        .sidebar-menu {
          flex: 1;
          padding: 20px 12px;
          display: flex;
          flex-direction: column;
          gap: 4px;
          overflow-y: auto;
        }

        .menu-item {
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 10px 16px;
          background: none;
          border: none;
          color: var(--text-muted);
          font-family: var(--font-family);
          font-size: 13px;
          font-weight: 600;
          border-radius: var(--radius-sm);
          cursor: pointer;
          transition: var(--transition);
          text-align: left;
          width: 100%;
          position: relative;
        }

        .menu-item:hover {
          color: var(--primary);
          background-color: rgba(var(--primary-rgb), 0.05);
        }

        .menu-item.active {
          color: var(--primary);
          background: linear-gradient(90deg, rgba(var(--primary-rgb), 0.1) 0%, rgba(var(--primary-rgb), 0.01) 100%);
        }

        .menu-icon {
          color: var(--text-light);
          transition: var(--transition);
        }

        .menu-item:hover .menu-icon,
        .menu-item.active .menu-icon {
          color: var(--primary);
        }

        .active-indicator {
          position: absolute;
          left: 0;
          top: 50%;
          transform: translateY(-50%);
          width: 4px;
          height: 18px;
          background-color: var(--primary);
          border-radius: 0 4px 4px 0;
        }

        .sidebar-footer {
          padding: 16px 12px;
          border-top: 1px solid var(--border);
        }

        .logout-btn {
          color: #ef4444;
        }

        .logout-btn:hover {
          background-color: rgba(239, 68, 68, 0.08);
          color: #dc2626;
        }
        
        .logout-btn:hover .menu-icon {
          color: #dc2626;
        }
      `}</style>
    </aside>
  );
}
