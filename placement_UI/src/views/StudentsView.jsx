import React, { useEffect, useState } from 'react';
import { api } from '../services/api';
import { Plus, Search, Filter, Download, UserPlus, Eye, Trash2, Edit2, X } from 'lucide-react';

export default function StudentsView() {
  const [students, setStudents] = useState([]);
  const [search, setSearch] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);
  const [showImportModal, setShowImportModal] = useState(false);
  const [departments, setDepartments] = useState([]);
  const [batches, setBatches] = useState([]);

  // Import states
  const [importBatchId, setImportBatchId] = useState('');
  const [importFile, setImportFile] = useState(null);
  const [importing, setImporting] = useState(false);

  // Form states
  const [rollNumber, setRollNumber] = useState('');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [gender, setGender] = useState('Male');
  const [dob, setDob] = useState('');
  const [selectedDept, setSelectedDept] = useState('');
  const [selectedBatch, setSelectedBatch] = useState('');
  const [cgpa, setCgpa] = useState('');
  const [backlogs, setBacklogs] = useState('0');
  const [resumeName, setResumeName] = useState('');
  const [resumeFile, setResumeFile] = useState(null);

  const loadData = async () => {
    const list = await api.getStudents();
    setStudents(list);

    const depts = await api.getDepartments();
    setDepartments(depts);
    if(depts.length > 0) setSelectedDept(depts[0].id);

    const bat = await api.getBatches();
    setBatches(bat);
    if (bat.length > 0) {
      setSelectedBatch(bat[0].id);
      setImportBatchId(bat[0].id.toString());
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleSaveStudent = async (e) => {
    e.preventDefault();
    try {
      const newStudent = {
        rollNumber,
        fullName,
        email,
        phoneNumber,
        gender,
        dob,
        departmentId: Number(selectedDept),
        batchId: Number(selectedBatch),
        cgpa: parseFloat(cgpa) || 0,
        backlogs: parseInt(backlogs) || 0,
        resumePath: ''
      };

      const saved = await api.addStudent(newStudent);

      if (resumeFile && saved && saved.id) {
        await api.uploadResume(saved.id, resumeFile);
      }

      // Clear form
      setRollNumber('');
      setFullName('');
      setEmail('');
      setPhoneNumber('');
      setGender('Male');
      setDob('');
      setCgpa('');
      setBacklogs('0');
      setResumeName('');
      setResumeFile(null);

      setShowAddModal(false);
      loadData();
    } catch (err) {
      console.error(err);
      alert("Failed to save student details or upload resume: " + err.message);
    }
  };

  const handleImportSave = async (e) => {
    e.preventDefault();
    if (!importFile) {
      alert("Please select an Excel file to import.");
      return;
    }
    setImporting(true);
    try {
      await api.importStudentsExcel(importFile, Number(importBatchId));
      setImportFile(null);
      setShowImportModal(false);
      loadData();
      alert("Students imported successfully!");
    } catch (err) {
      console.error(err);
      alert("Failed to import Excel spreadsheet: " + err.message);
    } finally {
      setImporting(false);
    }
  };

  const filteredStudents = students.filter(st => {
    const roll = st.rollNumber ? st.rollNumber.toLowerCase() : '';
    const name = st.fullName ? st.fullName.toLowerCase() : '';
    const dept = (st.departmentCode || st.departmentName || '').toLowerCase();
    const batch = (st.batchName || '').toLowerCase();
    const query = search.toLowerCase();
    return roll.includes(query) || name.includes(query) || dept.includes(query) || batch.includes(query);
  });

  return (
    <div className="view-container">
      {/* Search Header Row */}
      <div className="view-header">
        <div className="search-wrapper">
          <Search size={18} className="search-icon" />
          <input
            type="text"
            placeholder="Search by Register No, Name, Dept..."
            className="search-input"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <div className="view-actions">
          <button className="btn btn-secondary">
            <Filter size={16} />
            <span>Filter</span>
          </button>
          <button className="btn btn-secondary" onClick={() => setShowImportModal(true)}>
            <Download size={16} style={{ transform: 'rotate(180deg)' }} />
            <span>Import</span>
          </button>
          <button className="btn btn-secondary" title="Export PDF/Excel">
            <Download size={16} />
            <span>Export</span>
          </button>
          <button className="btn btn-primary" onClick={() => setShowAddModal(true)}>
            <Plus size={16} />
            <span>Add Student</span>
          </button>
        </div>
      </div>

      {/* Students Data Table */}
      <div className="card-panel table-panel">
        <div className="table-responsive">
          <table className="custom-table">
            <thead>
              <tr>
                <th>Register No</th>
                <th>Full Name</th>
                <th>Department</th>
                <th>Batch</th>
                <th>CGPA</th>
                <th>Backlogs</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredStudents.length > 0 ? (
                filteredStudents.map((st) => (
                  <tr key={st.id}>
                    <td style={{ fontWeight: 700, color: 'var(--text-main)' }}>{st.rollNumber}</td>
                    <td>{st.fullName}</td>
                    <td><span className="badge badge-info">{st.departmentCode || st.departmentName || 'N/A'}</span></td>
                    <td>{st.batchName || 'N/A'}</td>
                    <td>{st.cgpa.toFixed(2)}</td>
                    <td>
                      <span className={`badge ${st.backlogs > 0 ? 'badge-rejected' : 'badge-placed'}`}>
                        {st.backlogs}
                      </span>
                    </td>
                    <td>
                      <span className={`badge ${
                        st.placementStatus === 'PLACED' ? 'badge-placed' :
                        st.placementStatus === 'PENDING' ? 'badge-pending' : 'badge-rejected'
                      }`}>
                        {st.placementStatus}
                      </span>
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: '6px' }}>
                        <button className="btn-icon" title="View Profile"><Eye size={14} /></button>
                        <button className="btn-icon" title="Edit Student"><Edit2 size={14} /></button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="8" style={{ textAlign: 'center', padding: '30px', color: 'var(--text-light)' }}>
                    No students found matching filters.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="table-pagination">
          <span>Showing 1 to {filteredStudents.length} of {students.length} students</span>
          <div className="pag-buttons">
            <button className="pag-btn" disabled>Prev</button>
            <button className="pag-btn active">1</button>
            <button className="pag-btn">2</button>
            <button className="pag-btn">Next</button>
          </div>
        </div>
      </div>

      {/* Add Student Modal overlay */}
      {showAddModal && (
        <div className="modal-overlay">
          <div className="modal-card">
            <div className="modal-header">
              <h3 style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <UserPlus color="var(--primary)" />
                <span>Add Student Details</span>
              </h3>
              <button className="btn-icon" onClick={() => setShowAddModal(false)}>
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSaveStudent}>
              <div className="modal-body">
                {/* Personal Information section */}
                <h4 className="modal-section-title">Personal Information</h4>
                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label">Register Number *</label>
                    <input
                      type="text"
                      className="form-control"
                      placeholder="e.g. 21CS0901"
                      value={rollNumber}
                      onChange={(e) => setRollNumber(e.target.value)}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Full Name *</label>
                    <input
                      type="text"
                      className="form-control"
                      placeholder="e.g. Rahul Kumar"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      required
                    />
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label">Email ID *</label>
                    <input
                      type="email"
                      className="form-control"
                      placeholder="e.g. name@domain.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Phone Number *</label>
                    <input
                      type="tel"
                      className="form-control"
                      placeholder="e.g. 9876543210"
                      value={phoneNumber}
                      onChange={(e) => setPhoneNumber(e.target.value)}
                      required
                    />
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label">Gender</label>
                    <select className="form-control" value={gender} onChange={(e) => setGender(e.target.value)}>
                      <option>Male</option>
                      <option>Female</option>
                      <option>Other</option>
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Date of Birth</label>
                    <input
                      type="date"
                      className="form-control"
                      value={dob}
                      onChange={(e) => setDob(e.target.value)}
                    />
                  </div>
                </div>

                {/* Academic Details section */}
                <h4 className="modal-section-title" style={{ marginTop: '20px' }}>Academic Information</h4>
                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label">Department *</label>
                    <select
                      className="form-control"
                      value={selectedDept}
                      onChange={(e) => setSelectedDept(e.target.value)}
                      required
                    >
                      {departments.map(dept => (
                        <option key={dept.id} value={dept.id}>{dept.name} ({dept.code})</option>
                      ))}
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Training Batch *</label>
                    <select
                      className="form-control"
                      value={selectedBatch}
                      onChange={(e) => setSelectedBatch(e.target.value)}
                      required
                    >
                      {batches.map(batch => (
                        <option key={batch.id} value={batch.id}>{batch.name}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label">CGPA *</label>
                    <input
                      type="number"
                      step="0.01"
                      min="0"
                      max="10"
                      className="form-control"
                      placeholder="e.g. 8.75"
                      value={cgpa}
                      onChange={(e) => setCgpa(e.target.value)}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Backlogs count *</label>
                    <input
                      type="number"
                      min="0"
                      className="form-control"
                      value={backlogs}
                      onChange={(e) => setBacklogs(e.target.value)}
                      required
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label">Upload Resume (PDF)</label>
                  <input
                    type="file"
                    className="form-control"
                    accept=".pdf"
                    onChange={(e) => {
                      setResumeFile(e.target.files[0] || null);
                      setResumeName(e.target.files[0]?.name || '');
                    }}
                  />
                </div>
              </div>

              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setShowAddModal(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  Save Student
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Import Student Excel Modal */}
      {showImportModal && (
        <div className="modal-overlay">
          <div className="modal-card" style={{ maxWidth: '400px' }}>
            <div className="modal-header">
              <h3>Bulk Student Roster Import</h3>
              <button className="btn-icon" onClick={() => setShowImportModal(false)}>
                <X size={18} />
              </button>
            </div>
            <form onSubmit={handleImportSave}>
              <div className="modal-body">
                <div className="form-group">
                  <label className="form-label">Assign to Training Batch *</label>
                  <select
                    className="form-control"
                    value={importBatchId}
                    onChange={(e) => setImportBatchId(e.target.value)}
                    required
                  >
                    {batches.map(batch => (
                      <option key={batch.id} value={batch.id}>{batch.name}</option>
                    ))}
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Roster File (Excel .xlsx) *</label>
                  <input
                    type="file"
                    className="form-control"
                    accept=".xlsx,.xls"
                    onChange={(e) => setImportFile(e.target.files[0] || null)}
                    required
                  />
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setShowImportModal(false)} disabled={importing}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" disabled={importing}>
                  {importing ? 'Importing...' : 'Upload & Import'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <style>{`
        .table-panel {
          display: flex;
          flex-direction: column;
          gap: 16px;
        }

        .table-pagination {
          display: flex;
          justify-content: space-between;
          align-items: center;
          font-size: 13px;
          color: var(--text-muted);
          margin-top: 8px;
        }

        .pag-buttons {
          display: flex;
          gap: 6px;
        }

        .pag-btn {
          padding: 6px 12px;
          border: 1px solid var(--border);
          border-radius: var(--radius-sm);
          background-color: var(--bg-card);
          color: var(--text-main);
          font-size: 12px;
          font-weight: 600;
          cursor: pointer;
          transition: var(--transition);
        }

        .pag-btn:hover:not(:disabled) {
          border-color: var(--primary);
          color: var(--primary);
        }

        .pag-btn.active {
          background-color: var(--primary);
          color: #fff;
          border-color: var(--primary);
        }

        .pag-btn:disabled {
          opacity: 0.5;
          cursor: not-allowed;
        }

        .modal-section-title {
          font-size: 14px;
          font-weight: 700;
          color: var(--primary);
          border-bottom: 1px solid var(--border);
          padding-bottom: 6px;
          margin-bottom: 12px;
        }
      `}</style>
    </div>
  );
}
