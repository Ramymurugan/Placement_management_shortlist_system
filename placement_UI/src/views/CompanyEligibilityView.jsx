import React, { useEffect, useState } from 'react';
import { api } from '../services/api';
import { Check, ClipboardList, Layers, Settings, Award } from 'lucide-react';

export default function CompanyEligibilityView() {
  const [activeTab, setActiveTab] = useState('eligibility');
  const [minCgpa, setMinCgpa] = useState(8.00);
  const [minAttendance, setMinAttendance] = useState(85);
  const [maxBacklogs, setMaxBacklogs] = useState(0);
  const [allowPending, setAllowPending] = useState(true);
  const [success, setSuccess] = useState('');

  const loadData = async () => {
    const data = await api.getEligibility();
    setMinCgpa(data.minCgpa);
    setMinAttendance(data.minAttendance);
    setMaxBacklogs(data.maxBacklogs);
    setAllowPending(data.allowPending);
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    await api.saveEligibility({
      minCgpa: parseFloat(minCgpa),
      minAttendance: parseInt(minAttendance),
      maxBacklogs: parseInt(maxBacklogs),
      allowPending
    });
    setSuccess('Criteria rules saved successfully!');
    setTimeout(() => setSuccess(''), 3000);
  };

  return (
    <div className="view-container">
      {/* Category Tabs */}
      <div className="tab-list">
        <button
          className={`tab-btn ${activeTab === 'eligibility' ? 'active' : ''}`}
          onClick={() => setActiveTab('eligibility')}
        >
          Eligibility
        </button>
        <button
          className={`tab-btn ${activeTab === 'departments' ? 'active' : ''}`}
          onClick={() => setActiveTab('departments')}
        >
          Departments
        </button>
        <button
          className={`tab-btn ${activeTab === 'skills' ? 'active' : ''}`}
          onClick={() => setActiveTab('skills')}
        >
          Skills
        </button>
        <button
          className={`tab-btn ${activeTab === 'priority' ? 'active' : ''}`}
          onClick={() => setActiveTab('priority')}
        >
          Batch Priority
        </button>
      </div>

      {success && (
        <div className="alert-success">
          <Check size={16} />
          <span>{success}</span>
        </div>
      )}

      {/* Main setup area */}
      <div className="card-panel eligibility-card">
        {activeTab === 'eligibility' && (
          <form onSubmit={handleSave} className="eligibility-form">
            <div className="form-group-flex">
              <div className="form-group">
                <label className="form-label">Minimum CGPA</label>
                <input
                  type="number"
                  step="0.1"
                  min="0"
                  max="10"
                  className="form-control"
                  value={minCgpa}
                  onChange={(e) => setMinCgpa(e.target.value)}
                />
              </div>

              <div className="form-group">
                <label className="form-label">Minimum Attendance (%)</label>
                <input
                  type="number"
                  min="0"
                  max="100"
                  className="form-control"
                  value={minAttendance}
                  onChange={(e) => setMinAttendance(e.target.value)}
                />
              </div>

              <div className="form-group">
                <label className="form-label">Maximum Backlogs</label>
                <input
                  type="number"
                  min="0"
                  className="form-control"
                  value={maxBacklogs}
                  onChange={(e) => setMaxBacklogs(e.target.value)}
                />
              </div>
            </div>

            <div className="form-group-toggle">
              <span className="toggle-label">Allow Pending Placement Candidates</span>
              <label className="switch-toggle">
                <input
                  type="checkbox"
                  checked={allowPending}
                  onChange={(e) => setAllowPending(e.target.checked)}
                />
                <span className="slider-round" />
              </label>
            </div>

            <button type="submit" className="btn btn-primary" style={{ marginTop: '20px', width: 'fit-content' }}>
              Save Criteria
            </button>
          </form>
        )}

        {activeTab === 'departments' && (
          <div className="placeholder-tab-content">
            <Layers size={48} color="var(--primary)" />
            <h4>Department Filters</h4>
            <p>Restrict eligibility to specific academic fields (CSE, IT, AIDS, etc.).</p>
            <div className="checklist-grid">
              {['Computer Science', 'Information Technology', 'AIDS', 'Electronics', 'Electrical'].map(d => (
                <label key={d} className="checkbox-label" style={{ padding: '8px 12px', border: '1px solid var(--border)', borderRadius: '4px' }}>
                  <input type="checkbox" defaultChecked />
                  <span>{d}</span>
                </label>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'skills' && (
          <div className="placeholder-tab-content">
            <Award size={48} color="var(--primary)" />
            <h4>Skills Eligibility Map</h4>
            <p>Filter candidates based on assessment scoring in specific skills modules.</p>
            <div className="checklist-grid">
              {['Java / Spring Boot', 'Python / ML', 'React / Node.js', 'SQL / Databases', 'Aptitude & Comm'].map(s => (
                <label key={s} className="checkbox-label" style={{ padding: '8px 12px', border: '1px solid var(--border)', borderRadius: '4px' }}>
                  <input type="checkbox" defaultChecked />
                  <span>{s}</span>
                </label>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'priority' && (
          <div className="placeholder-tab-content">
            <ClipboardList size={48} color="var(--primary)" />
            <h4>Batch Priority Configuration</h4>
            <p>Prioritize training batch segments for hiring shortlists.</p>
            <ol className="priority-list">
              <li>SDE1 (Advanced Coding)</li>
              <li>SDE2 (Core Coding)</li>
              <li>Salesforce (Specialized Train)</li>
              <li>SAP (Core ERP Enterprise)</li>
            </ol>
          </div>
        )}
      </div>

      <style>{`
        .eligibility-card {
          padding: 30px;
        }

        .form-group-flex {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
          gap: 20px;
          margin-bottom: 24px;
        }

        .form-group-toggle {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 16px;
          border-radius: var(--radius-sm);
          background-color: var(--bg-app);
          border: 1px solid var(--border);
          max-width: 450px;
        }

        .toggle-label {
          font-size: 13px;
          font-weight: 600;
          color: var(--text-main);
        }

        /* Switch toggling slider */
        .switch-toggle {
          position: relative;
          display: inline-block;
          width: 44px;
          height: 24px;
        }

        .switch-toggle input {
          opacity: 0;
          width: 0;
          height: 0;
        }

        .slider-round {
          position: absolute;
          cursor: pointer;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background-color: var(--border);
          transition: .4s;
          border-radius: 24px;
        }

        .slider-round:before {
          position: absolute;
          content: "";
          height: 16px;
          width: 16px;
          left: 4px;
          bottom: 4px;
          background-color: white;
          transition: .4s;
          border-radius: 50%;
        }

        input:checked + .slider-round {
          background-color: var(--primary);
        }

        input:checked + .slider-round:before {
          transform: translateX(20px);
        }

        /* Placeholder Tab */
        .placeholder-tab-content {
          display: flex;
          flex-direction: column;
          align-items: center;
          text-align: center;
          gap: 12px;
          padding: 30px 0;
        }

        .placeholder-tab-content h4 {
          font-size: 16px;
          font-weight: 700;
        }

        .placeholder-tab-content p {
          font-size: 13px;
          color: var(--text-muted);
          max-width: 400px;
        }

        .checklist-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(160px, 1fr));
          gap: 12px;
          width: 100%;
          max-width: 550px;
          margin-top: 20px;
        }

        .priority-list {
          text-align: left;
          font-size: 14px;
          color: var(--text-main);
          margin-top: 12px;
          display: flex;
          flex-direction: column;
          gap: 6px;
          font-weight: 600;
        }

        .priority-list li {
          margin-left: 20px;
        }
      `}</style>
    </div>
  );
}
