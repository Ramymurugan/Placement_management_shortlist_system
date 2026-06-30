import React, { useEffect, useState } from 'react';
import { api } from '../services/api';
import { Plus, Search, Award, CheckCircle, Clock, XCircle, X } from 'lucide-react';

export default function OfferHistoryView() {
  const [offers, setOffers] = useState([]);
  const [students, setStudents] = useState([]);
  const [companies, setCompanies] = useState([]);
  const [search, setSearch] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);

  // Form states
  const [selectedRoll, setSelectedRoll] = useState('');
  const [selectedCompany, setSelectedCompany] = useState('');
  const [packageLpa, setPackageLpa] = useState('');
  const [offerDate, setOfferDate] = useState('');
  const [status, setStatus] = useState('Pending');

  const loadData = async () => {
    const list = await api.getOffers();
    setOffers(list);

    const stList = await api.getStudents();
    setStudents(stList);
    if(stList.length > 0) setSelectedRoll(stList[0].rollNumber);

    const cpList = await api.getCompanies();
    setCompanies(cpList);
    if(cpList.length > 0) setSelectedCompany(cpList[0].name);
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    const student = students.find(s => s.rollNumber === selectedRoll);
    if (!student) return;

    await api.addOffer({
      rollNumber: selectedRoll,
      name: student.fullName,
      company: selectedCompany,
      packageLpa: parseFloat(packageLpa),
      offerDate,
      status
    });

    setPackageLpa('');
    setOfferDate('');
    setStatus('Pending');
    setShowAddModal(false);
    loadData();
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'Accepted': return <CheckCircle size={14} color="var(--color-placed)" />;
      case 'Rejected': return <XCircle size={14} color="var(--color-rejected)" />;
      default: return <Clock size={14} color="var(--color-pending)" />;
    }
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'Accepted': return 'badge-placed';
      case 'Rejected': return 'badge-rejected';
      default: return 'badge-pending';
    }
  };

  const filteredOffers = offers.filter(o => 
    o.name.toLowerCase().includes(search.toLowerCase()) ||
    o.rollNumber.toLowerCase().includes(search.toLowerCase()) ||
    o.company.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="view-container">
      <div className="view-header">
        <div className="search-wrapper">
          <Search size={18} className="search-icon" />
          <input
            type="text"
            placeholder="Search offer records..."
            className="search-input"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <div className="view-actions">
          <button className="btn btn-primary" onClick={() => setShowAddModal(true)}>
            <Plus size={16} />
            <span>Add Offer</span>
          </button>
        </div>
      </div>

      <div className="card-panel">
        <div className="table-responsive">
          <table className="custom-table">
            <thead>
              <tr>
                <th>Register No</th>
                <th>Student Name</th>
                <th>Recruiting Company</th>
                <th>Package (LPA)</th>
                <th>Offer Date</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {filteredOffers.map((o) => (
                <tr key={o.id}>
                  <td style={{ fontWeight: 700 }}>{o.rollNumber}</td>
                  <td>{o.name}</td>
                  <td style={{ fontWeight: 600 }}>{o.company}</td>
                  <td style={{ fontWeight: 700, color: 'var(--primary)' }}>{o.packageLpa.toFixed(2)} LPA</td>
                  <td>{o.offerDate}</td>
                  <td>
                    <span className={`badge ${getStatusBadge(o.status)}`} style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                      {getStatusIcon(o.status)}
                      <span>{o.status}</span>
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
              <h3>Record Student Offer</h3>
              <button className="btn-icon" onClick={() => setShowAddModal(false)}>
                <X size={18} />
              </button>
            </div>
            <form onSubmit={handleSave}>
              <div className="modal-body">
                <div className="form-group">
                  <label className="form-label">Student Roll Number *</label>
                  <select
                    className="form-control"
                    value={selectedRoll}
                    onChange={(e) => setSelectedRoll(e.target.value)}
                    required
                  >
                    {students.map(s => (
                      <option key={s.id} value={s.rollNumber}>{s.rollNumber} - {s.fullName}</option>
                    ))}
                  </select>
                </div>

                <div className="form-group">
                  <label className="form-label">Recruiting Company *</label>
                  <select
                    className="form-control"
                    value={selectedCompany}
                    onChange={(e) => setSelectedCompany(e.target.value)}
                    required
                  >
                    {companies.map(c => (
                      <option key={c.id} value={c.name}>{c.name}</option>
                    ))}
                  </select>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label">Salary Package (LPA) *</label>
                    <input
                      type="number"
                      step="0.01"
                      className="form-control"
                      placeholder="e.g. 5.50"
                      value={packageLpa}
                      onChange={(e) => setPackageLpa(e.target.value)}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Offer Date *</label>
                    <input
                      type="date"
                      className="form-control"
                      value={offerDate}
                      onChange={(e) => setOfferDate(e.target.value)}
                      required
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label">Offer Status *</label>
                  <select
                    className="form-control"
                    value={status}
                    onChange={(e) => setStatus(e.target.value)}
                    required
                  >
                    <option>Pending</option>
                    <option>Accepted</option>
                    <option>Rejected</option>
                  </select>
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setShowAddModal(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  Save Offer
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
