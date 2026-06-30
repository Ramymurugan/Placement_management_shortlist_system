import React, { useEffect, useState } from 'react';
import { api } from '../services/api';
import { Search, Calendar, ChevronRight, Check, X, Info, Save } from 'lucide-react';

export default function AttendanceView() {
  const [date, setDate] = useState('2026-06-27');
  const [selectedBatch, setSelectedBatch] = useState('SDE1');
  const [statusFilter, setStatusFilter] = useState('All');
  const [batches, setBatches] = useState([]);
  const [records, setRecords] = useState([]);
  const [search, setSearch] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const loadBatches = async () => {
    const list = await api.getBatches();
    setBatches(list);
    if(list.length > 0) setSelectedBatch(list[0].name);
  };

  const fetchRecords = async () => {
    // We check if records exist for this date and batch in API
    let list = await api.getAttendance(date, selectedBatch);
    
    if (list.length > 0) {
      // Map API records to a flat structure uniform with the mock/fallback format
      list = list.map(rec => {
        let normalizedStatus = 'Present';
        if (rec.status) {
          const s = rec.status.toUpperCase();
          if (s === 'ABSENT') normalizedStatus = 'Absent';
          else if (s === 'LATE' || s === 'LEAVE') normalizedStatus = 'Leave';
        }
        return {
          rollNumber: rec.student ? rec.student.rollNumber : 'N/A',
          name: rec.student && rec.student.user ? rec.student.user.fullName : (rec.student ? `${rec.student.firstName || ''} ${rec.student.lastName || ''}`.trim() : 'N/A'),
          batch: rec.student && rec.student.trainingBatch ? rec.student.trainingBatch.name : 'N/A',
          status: normalizedStatus,
          date: rec.date
        };
      });
    } else {
      // If no records are found, we pull the students in this batch and pre-populate them as Present
      const students = await api.getStudents();
      const batchStudents = students.filter(s => (s.batchName || s.trainingBatch) === selectedBatch);
      list = batchStudents.map(s => ({
        rollNumber: s.rollNumber,
        name: s.fullName,
        batch: s.batchName || s.trainingBatch,
        status: 'Present',
        date: date
      }));
    }
    setRecords(list);
  };

  useEffect(() => {
    loadBatches();
  }, []);

  useEffect(() => {
    if(selectedBatch) {
      fetchRecords();
    }
  }, [date, selectedBatch]);

  const toggleStatus = (rollNumber, newStatus) => {
    setRecords(prev => prev.map(rec => {
      if(rec.rollNumber === rollNumber) {
        return { ...rec, status: newStatus };
      }
      return rec;
    }));
  };

  const handleSaveAttendance = async () => {
    const mapped = records.map(rec => {
      let dbStatus = 'PRESENT';
      if (rec.status === 'Absent') dbStatus = 'ABSENT';
      else if (rec.status === 'Leave') dbStatus = 'LATE';
      return {
        ...rec,
        status: dbStatus
      };
    });

    try {
      await api.saveAttendance(mapped);
      setSuccessMsg('Attendance marked successfully!');
      fetchRecords(); // Refresh state from backend
      setTimeout(() => setSuccessMsg(''), 3000);
    } catch (e) {
      console.error("Failed to save attendance", e);
    }
  };

  const filteredRecords = records.filter(rec => {
    const nameVal = rec.name || '';
    const rollVal = rec.rollNumber || '';
    const matchesSearch = nameVal.toLowerCase().includes(search.toLowerCase()) || rollVal.toLowerCase().includes(search.toLowerCase());
    const matchesStatus = statusFilter === 'All' || rec.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="view-container">
      {/* Attendance Settings & Filters Bar */}
      <div className="card-panel filters-panel">
        <div className="form-row">
          <div className="form-group">
            <label className="form-label">Select Date</label>
            <input
              type="date"
              className="form-control"
              value={date}
              onChange={(e) => setDate(e.target.value)}
            />
          </div>

          <div className="form-group">
            <label className="form-label">Training Batch</label>
            <select
              className="form-control"
              value={selectedBatch}
              onChange={(e) => setSelectedBatch(e.target.value)}
            >
              {batches.map(b => (
                <option key={b.id} value={b.name}>{b.name}</option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label className="form-label">Filter by Status</label>
            <select
              className="form-control"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="All">All Statuses</option>
              <option value="Present">Present</option>
              <option value="Absent">Absent</option>
              <option value="Leave">Leave</option>
            </select>
          </div>
        </div>

        <div className="filters-footer">
          <div className="search-wrapper">
            <Search size={18} className="search-icon" />
            <input
              type="text"
              placeholder="Search by student name or roll..."
              className="search-input"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <button className="btn btn-primary" onClick={handleSaveAttendance}>
            <Save size={16} />
            <span>Mark Attendance</span>
          </button>
        </div>
      </div>

      {successMsg && (
        <div className="alert-success">
          <Check size={16} />
          <span>{successMsg}</span>
        </div>
      )}

      {/* Attendance Grid Table */}
      <div className="card-panel">
        <div className="table-responsive">
          <table className="custom-table">
            <thead>
              <tr>
                <th>Register No</th>
                <th>Student Name</th>
                <th>Batch</th>
                <th>Status</th>
                <th>Quick Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredRecords.length > 0 ? (
                filteredRecords.map((rec) => (
                  <tr key={rec.rollNumber}>
                    <td style={{ fontWeight: 700 }}>{rec.rollNumber}</td>
                    <td>{rec.name}</td>
                    <td>{rec.batch}</td>
                    <td>
                      <span className={`badge ${
                        rec.status === 'Present' ? 'badge-placed' :
                        rec.status === 'Absent' ? 'badge-rejected' : 'badge-pending'
                      }`}>
                        {rec.status}
                      </span>
                    </td>
                    <td>
                      <div className="action-buttons-flex">
                        <button
                          className={`badge-btn present ${rec.status === 'Present' ? 'active' : ''}`}
                          onClick={() => toggleStatus(rec.rollNumber, 'Present')}
                          title="Mark Present"
                        >
                          <Check size={12} />
                        </button>
                        <button
                          className={`badge-btn absent ${rec.status === 'Absent' ? 'active' : ''}`}
                          onClick={() => toggleStatus(rec.rollNumber, 'Absent')}
                          title="Mark Absent"
                        >
                          <X size={12} />
                        </button>
                        <button
                          className={`badge-btn leave ${rec.status === 'Leave' ? 'active' : ''}`}
                          onClick={() => toggleStatus(rec.rollNumber, 'Leave')}
                          title="Mark Leave"
                        >
                          <Info size={12} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="5" style={{ textAlign: 'center', padding: '30px', color: 'var(--text-light)' }}>
                    No student records found. Check date and training batch filters.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <style>{`
        .filters-panel {
          display: flex;
          flex-direction: column;
          gap: 16px;
        }

        .filters-footer {
          display: flex;
          justify-content: space-between;
          align-items: center;
          flex-wrap: wrap;
          gap: 12px;
          border-top: 1px solid var(--border);
          padding-top: 16px;
        }

        .action-buttons-flex {
          display: flex;
          gap: 6px;
        }

        .badge-btn {
          border: 1px solid var(--border);
          background: none;
          width: 26px;
          height: 26px;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          color: var(--text-light);
          transition: var(--transition);
        }

        .badge-btn:hover {
          border-color: var(--text-muted);
          color: var(--text-main);
        }

        .badge-btn.present.active {
          background-color: var(--color-placed-bg);
          color: var(--color-placed);
          border-color: var(--color-placed);
        }

        .badge-btn.absent.active {
          background-color: var(--color-rejected-bg);
          color: var(--color-rejected);
          border-color: var(--color-rejected);
        }

        .badge-btn.leave.active {
          background-color: var(--color-pending-bg);
          color: var(--color-pending);
          border-color: var(--color-pending);
        }

        .alert-success {
          background-color: var(--color-placed-bg);
          color: var(--color-placed);
          border: 1px solid rgba(16, 185, 129, 0.15);
          padding: 10px 14px;
          border-radius: var(--radius-sm);
          display: flex;
          align-items: center;
          gap: 8px;
          font-weight: 600;
          font-size: 13px;
        }
      `}</style>
    </div>
  );
}
