import React, { useEffect, useState } from 'react';
import { api } from '../services/api';
import { 
  PlacementOverviewChart, 
  DepartmentWisePlacementChart, 
  TopPerformingBatchesChart 
} from '../components/Charts';
import { 
  Users, 
  GraduationCap, 
  Clock, 
  Calendar, 
  ArrowUpRight, 
  ArrowDownRight,
  TrendingUp,
  BellRing
} from 'lucide-react';

export default function DashboardView() {
  const [notifications, setNotifications] = useState([]);
  const [stats, setStats] = useState({
    totalStudents: 0,
    placedStudents: 0,
    pendingResults: 0,
    placementPercentage: 0,
    upcomingDrives: 0
  });
  
  useEffect(() => {
    async function loadNotifications() {
      const data = await api.getNotifications();
      setNotifications(data);
    }
    async function loadStats() {
      try {
        const data = await api.getDashboardStats();
        setStats(data);
      } catch (err) {
        console.error("Failed to load dashboard stats", err);
      }
    }
    loadNotifications();
    loadStats();
  }, []);

  return (
    <div className="view-container">
      {/* 4 Stats Cards Grid */}
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-info">
            <span className="stat-label">Total Students</span>
            <span className="stat-value">{stats.totalStudents}</span>
            <span className="stat-change up">
              <TrendingUp size={12} />
              <span>Registered in database</span>
            </span>
          </div>
          <div className="stat-icon-wrapper" style={{ backgroundColor: 'rgba(var(--primary-rgb), 0.1)', color: 'var(--primary)' }}>
            <Users size={24} />
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-info">
            <span className="stat-label">Placed Students</span>
            <span className="stat-value">{stats.placedStudents}</span>
            <span className="stat-change up">
              <TrendingUp size={12} />
              <span>{stats.placementPercentage.toFixed(1)}% placement rate</span>
            </span>
          </div>
          <div className="stat-icon-wrapper" style={{ backgroundColor: 'rgba(16, 185, 129, 0.1)', color: 'var(--color-placed)' }}>
            <GraduationCap size={24} />
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-info">
            <span className="stat-label">Pending Results</span>
            <span className="stat-value">{stats.pendingResults}</span>
            <span className="stat-change up">
              <TrendingUp size={12} />
              <span>Awaiting feedback</span>
            </span>
          </div>
          <div className="stat-icon-wrapper" style={{ backgroundColor: 'rgba(245, 158, 11, 0.1)', color: 'var(--color-pending)' }}>
            <Clock size={24} />
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-info">
            <span className="stat-label">Active Drives</span>
            <span className="stat-value">{stats.upcomingDrives}</span>
            <span className="stat-change" style={{ color: 'var(--text-light)' }}>
              <span>Drives scheduled</span>
            </span>
          </div>
          <div className="stat-icon-wrapper" style={{ backgroundColor: 'rgba(139, 92, 246, 0.1)', color: 'var(--color-scheduled)' }}>
            <Calendar size={24} />
          </div>
        </div>
      </div>

      {/* Main Row: Placement Overview & Department Wise */}
      <div className="dashboard-grid-row">
        <div className="card-panel placement-overview-panel">
          <div className="panel-header-actions">
            <h3 className="section-title">Placement Overview</h3>
            <span className="subtitle">Annual trend analytics</span>
          </div>
          <div className="chart-container-tall">
            <PlacementOverviewChart data={stats.placementOverview} />
          </div>
        </div>

        <div className="card-panel department-wise-panel">
          <h3 className="section-title">Department Wise Placement</h3>
          <div className="chart-container-tall">
            <DepartmentWisePlacementChart data={stats.departmentWise} />
          </div>
        </div>
      </div>

      {/* Bottom Row: Top Performing Batches & Notifications */}
      <div className="dashboard-grid-row">
        <div className="card-panel batches-perf-panel">
          <h3 className="section-title">Top Performing Batches (Avg Score)</h3>
          <TopPerformingBatchesChart data={stats.batchPerformance} />
        </div>

        <div className="card-panel notifications-panel">
          <div className="panel-header-title">
            <h3 className="section-title">
              <BellRing size={16} color="var(--primary)" />
              <span>Recent Notifications</span>
            </h3>
          </div>
          <div className="notifications-list">
            {notifications.map((notif) => (
              <div key={notif.id} className="notification-item">
                <div className="notif-bullet" style={{ 
                  backgroundColor: 
                    notif.type === 'shortlist' ? 'var(--primary)' :
                    notif.type === 'schedule' ? 'var(--color-info)' :
                    notif.type === 'approval' ? 'var(--color-pending)' :
                    notif.type === 'company' ? 'var(--color-placed)' : 'var(--color-scheduled)'
                }} />
                <div className="notif-info">
                  <p className="notif-text">{notif.text}</p>
                  <span className="notif-time">{notif.time}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <style>{`
        .dashboard-grid-row {
          display: grid;
          grid-template-columns: 1.5fr 1fr;
          gap: 20px;
        }

        .panel-header-actions {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 12px;
        }

        .panel-header-actions .subtitle {
          font-size: 11px;
          font-weight: 600;
          color: var(--text-light);
        }

        .chart-container-tall {
          min-height: 220px;
          display: flex;
          flex-direction: column;
          justify-content: center;
        }

        .notifications-list {
          display: flex;
          flex-direction: column;
          gap: 12px;
          max-height: 180px;
          overflow-y: auto;
          padding-right: 6px;
        }

        .notification-item {
          display: flex;
          align-items: flex-start;
          gap: 10px;
          padding: 8px 10px;
          border-radius: var(--radius-sm);
          background-color: var(--bg-app);
          border: 1px solid var(--border);
          transition: var(--transition);
        }

        .notification-item:hover {
          border-color: var(--primary);
        }

        .notif-bullet {
          width: 8px;
          height: 8px;
          border-radius: 50%;
          margin-top: 6px;
          flex-shrink: 0;
        }

        .notif-info {
          display: flex;
          flex-direction: column;
          gap: 2px;
        }

        .notif-text {
          font-size: 12px;
          font-weight: 600;
          color: var(--text-main);
        }

        .notif-time {
          font-size: 10px;
          color: var(--text-muted);
        }

        @media (max-width: 900px) {
          .dashboard-grid-row {
            grid-template-columns: 1fr;
          }
        }
      `}</style>
    </div>
  );
}
