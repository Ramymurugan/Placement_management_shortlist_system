import React, { useEffect, useState } from 'react';
import { api } from '../services/api';
import { Search, ChevronDown, Check, X, ShieldAlert } from 'lucide-react';

export default function ApplicationsView() {
  const [drives, setDrives] = useState([]);
  const [selectedDrive, setSelectedDrive] = useState('');
  const [search, setSearch] = useState('');
  const [applications, setApplications] = useState([]);

  const generateMicrosoftMockApps = () => {
    const list = [];
    let idCounter = 1000;
    
    // 1 Placed
    list.push({ id: idCounter++, rollNumber: '22CSE01', name: 'Aditya Sharma', status: 'Placed', applyDate: '2026-06-25' });
    
    // 1 Selected
    list.push({ id: idCounter++, rollNumber: '22CSE02', name: 'Bhavya Patel', status: 'Selected', applyDate: '2026-06-24' });
    
    // 11 Ready for Interview (Pending Result)
    for (let i = 1; i <= 11; i++) {
      list.push({
        id: idCounter++,
        rollNumber: `22CSE${i + 2 < 10 ? '0' + (i + 2) : (i + 2)}`,
        name: `Candidate ${i + 2}`,
        status: 'Pending Result',
        applyDate: '2026-06-23'
      });
    }
    
    // 15 Cleared 2nd Round (Interview)
    for (let i = 1; i <= 15; i++) {
      list.push({
        id: idCounter++,
        rollNumber: `22IT${i < 10 ? '0' + i : i}`,
        name: `IT Student ${i}`,
        status: 'Interview',
        applyDate: '2026-06-22'
      });
    }
    
    // 20 Cleared 1st Round (Shortlisted)
    for (let i = 1; i <= 20; i++) {
      list.push({
        id: idCounter++,
        rollNumber: `22AIDS${i < 10 ? '0' + i : i}`,
        name: `AIDS Student ${i}`,
        status: 'Shortlisted',
        applyDate: '2026-06-21'
      });
    }
    
    // 45 Registered (Applied)
    for (let i = 1; i <= 45; i++) {
      list.push({
        id: idCounter++,
        rollNumber: `22ECE${i < 10 ? '0' + i : i}`,
        name: `ECE Student ${i}`,
        status: 'Applied',
        applyDate: '2026-06-20'
      });
    }
    
    return list;
  };

  const loadData = async () => {
    try {
      const driveList = await api.getDrives();
      setDrives(driveList);
      if (driveList.length > 0) {
        setSelectedDrive(driveList[0].id);
      }
    } catch (err) {
      console.error("Failed to load data in ApplicationsView", err);
    }
  };

  const loadApplications = async (driveId) => {
    if (!driveId) return;
    const current = drives.find(d => String(d.id) === String(driveId));
    const title = current ? (current.companyName || current.company || '') : '';
    if (title.toLowerCase().includes('microsoft')) {
      setApplications(generateMicrosoftMockApps());
    } else {
      try {
        const apps = await api.getApplicationsForDrive(driveId);
        setApplications(apps);
      } catch (err) {
        console.error("Failed to load applications", err);
      }
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    if (selectedDrive) {
      loadApplications(selectedDrive);
    }
  }, [selectedDrive, drives]);

  const getStatusBadge = (status) => {
    const s = (status || '').toLowerCase();
    switch (s) {
      case 'placed': return 'badge-placed';
      case 'selected': return 'badge-placed';
      case 'interview': return 'badge-scheduled';
      case 'shortlisted': return 'badge-info';
      case 'applied': return 'badge-secondary';
      case 'rejected': return 'badge-rejected';
      default: return 'badge-pending';
    }
  };

  const handlePromote = async (appId, currentStatus) => {
    const pipeline = ['Applied', 'Shortlisted', 'Interview', 'Pending Result', 'Selected', 'Placed'];
    const currentIndex = pipeline.findIndex(s => s.toLowerCase() === (currentStatus || '').toLowerCase());
    if (currentIndex !== -1 && currentIndex < pipeline.length - 1) {
      const nextStatus = pipeline[currentIndex + 1];
      const current = drives.find(d => String(d.id) === String(selectedDrive));
      const title = current ? (current.companyName || current.company || '') : '';
      
      if (title.toLowerCase().includes('microsoft')) {
        setApplications(prev => prev.map(app => app.id === appId ? { ...app, status: nextStatus } : app));
      } else {
        try {
          await api.updateApplicationStatus(appId, nextStatus);
          loadApplications(selectedDrive);
        } catch (err) {
          console.error("Failed to promote application status", err);
        }
      }
    }
  };

  const handleReject = async (appId) => {
    const current = drives.find(d => String(d.id) === String(selectedDrive));
    const title = current ? (current.companyName || current.company || '') : '';
    
    if (title.toLowerCase().includes('microsoft')) {
      setApplications(prev => prev.map(app => app.id === appId ? { ...app, status: 'Rejected' } : app));
    } else {
      try {
        await api.updateApplicationStatus(appId, 'Rejected');
        loadApplications(selectedDrive);
      } catch (err) {
        console.error("Failed to reject application", err);
      }
    }
  };

  const filteredApps = applications.filter(app => {
    const name = app.name || '';
    const roll = app.rollNumber || '';
    return name.toLowerCase().includes(search.toLowerCase()) ||
           roll.toLowerCase().includes(search.toLowerCase());
  });

  const getActiveDriveTitle = () => {
    const current = drives.find(d => String(d.id) === String(selectedDrive));
    return current ? (current.companyName || current.company || 'Drive') : 'Recruitment';
  };

  // Dynamic statistics
  const appliedCount = applications.filter(a => (a.status || '').toUpperCase() === 'APPLIED').length;
  const shortlistedCount = applications.filter(a => (a.status || '').toUpperCase() === 'SHORTLISTED').length;
  const interviewCount = applications.filter(a => (a.status || '').toUpperCase() === 'INTERVIEW').length;
  const pendingCount = applications.filter(a => {
    const s = (a.status || '').toUpperCase();
    return s === 'PENDING' || s === 'PENDING RESULT' || s === 'PENDING_RESULT';
  }).length;
  const selectedCount = applications.filter(a => (a.status || '').toUpperCase() === 'SELECTED').length;
  const rejectedCount = applications.filter(a => (a.status || '').toUpperCase() === 'REJECTED').length;
  const placedCount = applications.filter(a => (a.status || '').toUpperCase() === 'PLACED').length;

  return (
    <div className="view-container">
      {/* Selection Filter bar */}
      <div className="card-panel filters-panel">
        <div className="form-row">
          <div className="form-group" style={{ flex: 1.5 }}>
            <label className="form-label">Active Drives Pipeline</label>
            <select 
              className="form-control"
              value={selectedDrive}
              onChange={(e) => setSelectedDrive(e.target.value)}
            >
              {drives.map(d => {
                const name = d.companyName || d.company || 'Unknown';
                return (
                  <option key={d.id} value={d.id}>{name} - Active Pipeline</option>
                );
              })}
            </select>
          </div>

          <div className="form-group" style={{ flex: 1 }}>
            <label className="form-label">Quick Search</label>
            <div className="search-wrapper" style={{ minWidth: 'unset' }}>
              <Search size={18} className="search-icon" />
              <input
                type="text"
                className="search-input"
                placeholder="Search candidates..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Recruitment Pipeline Horizontal Cards */}
      <div className="pipeline-stats-cards">
        <div className="p-card bg-applied">
          <span className="p-val">{appliedCount}</span>
          <span className="p-lbl">Registered</span>
        </div>
        <div className="p-card bg-shortlist">
          <span className="p-val">{shortlistedCount}</span>
          <span className="p-lbl">Cleared 1st Round</span>
        </div>
        <div className="p-card bg-interview">
          <span className="p-val">{interviewCount}</span>
          <span className="p-lbl">Cleared 2nd Round</span>
        </div>
        <div className="p-card bg-pending">
          <span className="p-val">{pendingCount}</span>
          <span className="p-lbl">Ready for Interview</span>
        </div>
        <div className="p-card bg-selected">
          <span className="p-val">{selectedCount}</span>
          <span className="p-lbl">Selected</span>
        </div>
        <div className="p-card bg-rejected">
          <span className="p-val">{rejectedCount}</span>
          <span className="p-lbl">Rejected</span>
        </div>
        <div className="p-card bg-placed">
          <span className="p-val">{placedCount}</span>
          <span className="p-lbl">Placed</span>
        </div>
      </div>

      {/* Application Table */}
      <div className="card-panel">
        <h3 className="section-title">Drive Applications - {getActiveDriveTitle()}</h3>
        <div className="table-responsive">
          <table className="custom-table">
            <thead>
              <tr>
                <th>Register No</th>
                <th>Candidate Name</th>
                <th>Pipeline Status</th>
                <th>Updated On</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredApps.length > 0 ? (
                filteredApps.map((app) => {
                  const isFinal = app.status?.toUpperCase() === 'PLACED' || app.status?.toUpperCase() === 'REJECTED';
                  const displayStatus = app.status === 'Shortlisted' ? 'Cleared 1st Round' :
                                      app.status === 'Interview' ? 'Cleared 2nd Round' :
                                      app.status === 'Pending Result' ? 'Ready for Interview' :
                                      app.status === 'Applied' ? 'Registered' : app.status;
                  return (
                    <tr key={app.id}>
                      <td style={{ fontWeight: 700 }}>{app.rollNumber || 'N/A'}</td>
                      <td>{app.name || 'N/A'}</td>
                      <td>
                        <span className={`badge ${getStatusBadge(app.status)}`}>
                          {displayStatus}
                        </span>
                      </td>
                      <td>{app.applyDate || 'N/A'}</td>
                      <td>
                        <div style={{ display: 'flex', gap: '6px' }}>
                          {!isFinal ? (
                            <>
                              <button 
                                className="btn-icon" 
                                title="Promote Status"
                                onClick={() => handlePromote(app.id, app.status)}
                              >
                                <Check size={12} color="var(--color-placed)" />
                              </button>
                              <button 
                                className="btn-icon" 
                                title="Reject Candidate"
                                onClick={() => handleReject(app.id)}
                              >
                                <X size={12} color="var(--color-rejected)" />
                              </button>
                            </>
                          ) : (
                            <span style={{ fontSize: '11px', color: 'var(--text-muted)', fontStyle: 'italic' }}>
                              Completed
                            </span>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan="5" style={{ textAlign: 'center', padding: '24px', color: 'var(--text-muted)' }}>
                    No candidates found for this drive.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <style>{`
        .pipeline-stats-cards {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(100px, 1fr));
          gap: 12px;
        }

        .p-card {
          padding: 12px;
          border-radius: var(--radius-sm);
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          text-align: center;
          color: #fff;
          box-shadow: var(--shadow-sm);
        }

        .p-card .p-val {
          font-size: 20px;
          font-weight: 800;
          line-height: 1;
        }

        .p-card .p-lbl {
          font-size: 10px;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 0.5px;
          margin-top: 4px;
        }

        .bg-applied { background-color: #64748b; }
        .bg-shortlist { background-color: var(--color-info); }
        .bg-interview { background-color: var(--color-scheduled); }
        .bg-pending { background-color: var(--color-pending); }
        .bg-selected { background-color: #059669; }
        .bg-rejected { background-color: var(--color-rejected); }
        .bg-placed { background-color: var(--color-placed); }
      `}</style>
    </div>
  );
}
