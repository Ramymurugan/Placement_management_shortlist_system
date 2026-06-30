import React, { useEffect, useState } from 'react';
import { api } from '../services/api';
import { Plus, Search, Eye, Trash2, X } from 'lucide-react';

export default function TrainingBatchesView() {
  const [batches, setBatches] = useState([]);
  const [search, setSearch] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);
  const [name, setName] = useState('');
  const [passingYear, setPassingYear] = useState('2026');

  const loadData = async () => {
    const list = await api.getBatches();
    try {
      const students = await api.getStudents();
      const mapped = list.map(b => {
        const total = students.filter(s => s.batchId === b.id || s.batchName === b.name).length;
        return { ...b, totalStudents: total };
      });
      setBatches(mapped);
    } catch (e) {
      console.error("Failed to fetch students count", e);
      setBatches(list);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    await api.addBatch({ name, passingYear: parseInt(passingYear) || 2026 });
    setName('');
    setPassingYear('2026');
    setShowAddModal(false);
    loadData();
  };

  const filteredBatches = batches.filter(b => 
    b.name.toLowerCase().includes(search.toLowerCase()) ||
    (b.passingYear && String(b.passingYear).includes(search))
  );

  return (
    <div className="view-container">
      <div className="view-header">
        <div className="search-wrapper">
          <Search size={18} className="search-icon" />
          <input
            type="text"
            placeholder="Search batches..."
            className="search-input"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <div className="view-actions">
          <button className="btn btn-primary" onClick={() => setShowAddModal(true)}>
            <Plus size={16} />
            <span>Add Batch</span>
          </button>
        </div>
      </div>

      <div className="card-panel">
        <div className="table-responsive">
          <table className="custom-table">
            <thead>
              <tr>
                <th>#</th>
                <th>Batch Name</th>
                <th>Passing Year</th>
                <th>Total Students</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredBatches.map((batch, i) => (
                <tr key={batch.id}>
                  <td>{i + 1}</td>
                  <td style={{ fontWeight: 600 }}>{batch.name}</td>
                  <td style={{ color: 'var(--text-muted)' }}>{batch.passingYear || 'N/A'}</td>
                  <td>{batch.totalStudents}</td>
                  <td>
                    <div style={{ display: 'flex', gap: '6px' }}>
                      <button className="btn-icon" title="View Details"><Eye size={14} /></button>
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
          <div className="modal-card" style={{ maxWidth: '450px' }}>
            <div className="modal-header">
              <h3>Add Training Batch</h3>
              <button className="btn-icon" onClick={() => setShowAddModal(false)}>
                <X size={18} />
              </button>
            </div>
            <form onSubmit={handleSave}>
              <div className="modal-body">
                <div className="form-group">
                  <label className="form-label">Batch Name *</label>
                  <input
                    type="text"
                    className="form-control"
                    placeholder="e.g. SDE1 or Salesforce"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Passing Year *</label>
                  <input
                    type="number"
                    className="form-control"
                    placeholder="e.g. 2026"
                    value={passingYear}
                    onChange={(e) => setPassingYear(e.target.value)}
                    required
                  />
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setShowAddModal(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  Save Batch
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
