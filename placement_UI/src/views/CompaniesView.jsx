import React, { useEffect, useState } from 'react';
import { api } from '../services/api';
import { Plus, Search, Building2, ExternalLink, Settings, X } from 'lucide-react';

export default function CompaniesView({ onNavigate }) {
  const [companies, setCompanies] = useState([]);
  const [search, setSearch] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);
  
  // Real DB Fields
  const [name, setName] = useState('');
  const [industry, setIndustry] = useState('');
  const [website, setWebsite] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [minCgpa, setMinCgpa] = useState('');
  const [backlogsAllowed, setBacklogsAllowed] = useState('0');
  const [minAttendancePercentage, setMinAttendancePercentage] = useState('0');
  const [packageAmount, setPackageAmount] = useState('');

  const loadData = async () => {
    try {
      const list = await api.getCompanies();
      setCompanies(list);
    } catch (err) {
      console.error("Failed to load companies", err);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      await api.addCompany({
        name,
        industry,
        website,
        contactEmail,
        minCgpa: parseFloat(minCgpa) || 0.0,
        backlogsAllowed: parseInt(backlogsAllowed) || 0,
        minAttendancePercentage: parseFloat(minAttendancePercentage) || 0.0,
        packageAmount: parseFloat(packageAmount) || 0.0
      });
      setName('');
      setIndustry('');
      setWebsite('');
      setContactEmail('');
      setMinCgpa('');
      setBacklogsAllowed('0');
      setMinAttendancePercentage('0');
      setPackageAmount('');
      setShowAddModal(false);
      loadData();
    } catch (err) {
      console.error("Failed to add company", err);
    }
  };

  const filteredCompanies = companies.filter(c => {
    const nameVal = c.name || '';
    const industryVal = c.industry || '';
    return nameVal.toLowerCase().includes(search.toLowerCase()) ||
           industryVal.toLowerCase().includes(search.toLowerCase());
  });

  return (
    <div className="view-container">
      <div className="view-header">
        <div className="search-wrapper">
          <Search size={18} className="search-icon" />
          <input
            type="text"
            placeholder="Search companies by name or industry..."
            className="search-input"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <div className="view-actions">
          <button className="btn btn-secondary" onClick={() => onNavigate('shortlist')}>
            <Settings size={16} />
            <span>Configure Eligibility</span>
          </button>
          <button className="btn btn-primary" onClick={() => setShowAddModal(true)}>
            <Plus size={16} />
            <span>Add Company</span>
          </button>
        </div>
      </div>

      <div className="card-panel">
        <div className="table-responsive">
          <table className="custom-table">
            <thead>
              <tr>
                <th>#</th>
                <th>Company Name</th>
                <th>Industry</th>
                <th>Package (LPA)</th>
                <th>Min CGPA</th>
                <th>Min Attendance</th>
                <th>Contact Email</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredCompanies.map((c, idx) => (
                <tr key={c.id}>
                  <td>{idx + 1}</td>
                  <td style={{ fontWeight: 700 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <Building2 size={16} color="var(--primary)" />
                      {c.website ? (
                        <a href={c.website} target="_blank" rel="noopener noreferrer" style={{ display: 'flex', alignItems: 'center', gap: '4px', color: 'inherit' }}>
                          <span>{c.name}</span>
                          <ExternalLink size={12} style={{ opacity: 0.6 }} />
                        </a>
                      ) : (
                        <span>{c.name}</span>
                      )}
                    </div>
                  </td>
                  <td style={{ fontWeight: 500 }}>{c.industry || 'N/A'}</td>
                  <td style={{ fontWeight: 700, color: 'var(--primary)' }}>
                    {c.packageAmount !== undefined && c.packageAmount !== null ? c.packageAmount.toFixed(2) : '0.00'} LPA
                  </td>
                  <td style={{ fontWeight: 600 }}>
                    {c.minCgpa !== undefined && c.minCgpa !== null ? c.minCgpa.toFixed(2) : '0.00'}
                  </td>
                  <td>
                    <span className="badge badge-info">{c.minAttendancePercentage || 0}% Min</span>
                  </td>
                  <td style={{ fontSize: '12px' }}>{c.contactEmail || 'N/A'}</td>
                  <td>
                    <div style={{ display: 'flex', gap: '6px' }}>
                      <button 
                        className="btn-icon" 
                        title="Eligibility Rules"
                        onClick={() => onNavigate('shortlist')}
                      >
                        <Settings size={14} />
                      </button>
                    </div>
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
              <h3>Add Corporate Partner</h3>
              <button className="btn-icon" onClick={() => setShowAddModal(false)}>
                <X size={18} />
              </button>
            </div>
            <form onSubmit={handleSave}>
              <div className="modal-body" style={{ maxHeight: '70vh', overflowY: 'auto', padding: '16px 20px' }}>
                <div className="form-group">
                  <label className="form-label">Company Name *</label>
                  <input
                    type="text"
                    className="form-control"
                    placeholder="e.g. Google or Microsoft"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Industry *</label>
                  <input
                    type="text"
                    className="form-control"
                    placeholder="e.g. Technology or Consulting"
                    value={industry}
                    onChange={(e) => setIndustry(e.target.value)}
                    required
                  />
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label">Website</label>
                    <input
                      type="url"
                      className="form-control"
                      placeholder="e.g. https://google.com"
                      value={website}
                      onChange={(e) => setWebsite(e.target.value)}
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Contact Email *</label>
                    <input
                      type="email"
                      className="form-control"
                      placeholder="e.g. careers@google.com"
                      value={contactEmail}
                      onChange={(e) => setContactEmail(e.target.value)}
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
                      placeholder="e.g. 12.50"
                      value={packageAmount}
                      onChange={(e) => setPackageAmount(e.target.value)}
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
                      value={minCgpa}
                      onChange={(e) => setMinCgpa(e.target.value)}
                      required
                    />
                  </div>
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label">Backlogs Allowed</label>
                    <input
                      type="number"
                      className="form-control"
                      placeholder="e.g. 0"
                      value={backlogsAllowed}
                      onChange={(e) => setBacklogsAllowed(e.target.value)}
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Min Attendance (%)</label>
                    <input
                      type="number"
                      className="form-control"
                      placeholder="e.g. 75"
                      value={minAttendancePercentage}
                      onChange={(e) => setMinAttendancePercentage(e.target.value)}
                    />
                  </div>
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setShowAddModal(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  Save Company
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
