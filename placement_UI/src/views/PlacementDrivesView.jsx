import React, { useEffect, useState } from 'react';
import { api } from '../services/api';
import { Plus, Search, Calendar, MapPin, X } from 'lucide-react';

export default function PlacementDrivesView() {
  const [drives, setDrives] = useState([]);
  const [companies, setCompanies] = useState([]);
  const [search, setSearch] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);
  
  // Form states matching DriveDTO
  const [companyId, setCompanyId] = useState('');
  const [title, setTitle] = useState('');
  const [jobDescription, setJobDescription] = useState('');
  const [driveDate, setDriveDate] = useState('');
  const [minimumCgpa, setMinimumCgpa] = useState('');
  const [packageAmount, setPackageAmount] = useState('');
  const [location, setLocation] = useState('');

  // AI JD Analysis states
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [aiAnalysisResult, setAiAnalysisResult] = useState('');

  const handleAnalyzeJD = async () => {
    if (!jobDescription || jobDescription.trim().isEmpty) {
      alert("Please provide a Job Description text first.");
      return;
    }
    setIsAnalyzing(true);
    setAiAnalysisResult('');
    try {
      const criteria = await api.extractCriteriaFromJD(jobDescription);
      if (criteria && criteria.minCgpa) {
        setMinimumCgpa(criteria.minCgpa.toString());
        setAiAnalysisResult(
          `Extracted Min CGPA: ${criteria.minCgpa.toFixed(2)} | Backlogs Allowed: ${criteria.backlogsAllowed !== undefined ? criteria.backlogsAllowed : '0'} | Skills: ${criteria.requiredSkills ? criteria.requiredSkills.join(', ') : 'None'}`
        );
      } else {
        alert("Failed to parse criteria. Check formatting of your Job Description.");
      }
    } catch (err) {
      console.error(err);
      alert("AI Service returned empty criteria or failed to connect.");
    } finally {
      setIsAnalyzing(false);
    }
  };

  const loadData = async () => {
    try {
      const list = await api.getDrives();
      setDrives(list);

      const compList = await api.getCompanies();
      setCompanies(compList);
      if (compList.length > 0) {
        setCompanyId(compList[0].id.toString());
      }
    } catch (err) {
      console.error("Failed to load placement drives", err);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      await api.addDrive({
        companyId: parseInt(companyId),
        title,
        jobDescription,
        driveDate,
        minimumCgpa: parseFloat(minimumCgpa) || 0.0,
        packageAmount: parseFloat(packageAmount) || 0.0,
        location
      });
      setTitle('');
      setJobDescription('');
      setDriveDate('');
      setMinimumCgpa('');
      setPackageAmount('');
      setLocation('');
      setShowAddModal(false);
      loadData();
    } catch (err) {
      console.error("Failed to save drive", err);
    }
  };

  const filteredDrives = drives.filter(d => {
    const companyVal = d.companyName || '';
    const titleVal = d.title || '';
    const locationVal = d.location || '';
    return companyVal.toLowerCase().includes(search.toLowerCase()) ||
           titleVal.toLowerCase().includes(search.toLowerCase()) ||
           locationVal.toLowerCase().includes(search.toLowerCase());
  });

  return (
    <div className="view-container">
      <div className="view-header">
        <div className="search-wrapper">
          <Search size={18} className="search-icon" />
          <input
            type="text"
            placeholder="Search drives by company, role or location..."
            className="search-input"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <div className="view-actions">
          <button className="btn btn-primary" onClick={() => setShowAddModal(true)}>
            <Plus size={16} />
            <span>Add Drive</span>
          </button>
        </div>
      </div>

      <div className="card-panel">
        <div className="table-responsive">
          <table className="custom-table">
            <thead>
              <tr>
                <th>#</th>
                <th>Company</th>
                <th>Role/Title</th>
                <th>Drive Date</th>
                <th>Min CGPA</th>
                <th>Package (LPA)</th>
                <th>Location</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {filteredDrives.map((d, index) => (
                <tr key={d.id}>
                  <td>{index + 1}</td>
                  <td style={{ fontWeight: 700 }}>{d.companyName}</td>
                  <td style={{ fontWeight: 500 }}>{d.title}</td>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <Calendar size={14} color="var(--text-light)" />
                      <span>{d.driveDate}</span>
                    </div>
                  </td>
                  <td style={{ fontWeight: 600 }}>{d.minimumCgpa !== undefined && d.minimumCgpa !== null ? d.minimumCgpa.toFixed(2) : '0.00'}</td>
                  <td style={{ fontWeight: 700, color: 'var(--primary)' }}>
                    {d.packageAmount !== undefined && d.packageAmount !== null ? d.packageAmount.toFixed(2) : '0.00'} LPA
                  </td>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <MapPin size={14} color="var(--text-light)" />
                      <span>{d.location}</span>
                    </div>
                  </td>
                  <td>
                    <span className={`badge ${
                      d.status === 'UPCOMING' ? 'badge-scheduled' : 'badge-placed'
                    }`}>
                      {d.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {showAddModal && (
        <div className="modal-overlay">
          <div className="modal-card" style={{ maxWidth: '500px' }}>
            <div className="modal-header">
              <h3>Create Placement Drive</h3>
              <button className="btn-icon" onClick={() => setShowAddModal(false)}>
                <X size={18} />
              </button>
            </div>
            <form onSubmit={handleSave}>
              <div className="modal-body" style={{ maxHeight: '70vh', overflowY: 'auto', padding: '16px 20px' }}>
                <div className="form-group">
                  <label className="form-label">Select Company *</label>
                  <select
                    className="form-control"
                    value={companyId}
                    onChange={(e) => setCompanyId(e.target.value)}
                    required
                  >
                    {companies.map(c => (
                      <option key={c.id} value={c.id}>{c.name}</option>
                    ))}
                  </select>
                </div>

                <div className="form-group">
                  <label className="form-label">Drive Title/Role *</label>
                  <input
                    type="text"
                    className="form-control"
                    placeholder="e.g. Software Engineer Intern or Associate Analyst"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    required
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Job Description</label>
                  <textarea
                    className="form-control"
                    placeholder="Provide description of eligibility, roles, and skills required..."
                    rows={3}
                    style={{ resize: 'vertical', fontFamily: 'inherit' }}
                    value={jobDescription}
                    onChange={(e) => setJobDescription(e.target.value)}
                  />
                  <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '6px' }}>
                    <button
                      type="button"
                      className="btn btn-secondary"
                      style={{ padding: '4px 10px', fontSize: '11px' }}
                      onClick={handleAnalyzeJD}
                      disabled={isAnalyzing}
                    >
                      {isAnalyzing ? 'Extracting...' : 'AI Extract Criteria'}
                    </button>
                  </div>
                  {aiAnalysisResult && (
                    <div style={{ marginTop: '8px', padding: '8px 12px', fontSize: '11px', borderRadius: '4px', backgroundColor: 'var(--color-placed-bg)', color: 'var(--color-placed)', border: '1px solid rgba(16, 185, 129, 0.1)', fontWeight: 600 }}>
                      {aiAnalysisResult}
                    </div>
                  )}
                </div>
                
                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label">Drive Date *</label>
                    <input
                      type="date"
                      className="form-control"
                      value={driveDate}
                      onChange={(e) => setDriveDate(e.target.value)}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Min CGPA Required *</label>
                    <input
                      type="number"
                      step="0.01"
                      className="form-control"
                      placeholder="e.g. 7.50"
                      value={minimumCgpa}
                      onChange={(e) => setMinimumCgpa(e.target.value)}
                      required
                    />
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label">Package (LPA) *</label>
                    <input
                      type="number"
                      step="0.01"
                      className="form-control"
                      placeholder="e.g. 8.50"
                      value={packageAmount}
                      onChange={(e) => setPackageAmount(e.target.value)}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Location/Venue *</label>
                    <input
                      type="text"
                      className="form-control"
                      placeholder="e.g. Auditorium or Virtual/Remote"
                      value={location}
                      onChange={(e) => setLocation(e.target.value)}
                      required
                    />
                  </div>
                </div>
              </div>
              
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setShowAddModal(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  Save Drive
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
