import React, { useEffect, useState } from 'react';
import { api } from '../services/api';
import { Plus, Search, Eye, Trash2, X } from 'lucide-react';

export default function DepartmentsView() {
  const [departments, setDepartments] = useState([]);
  const [search, setSearch] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);
  const [name, setName] = useState('');
  const [code, setCode] = useState('');

  const loadData = async () => {
    const list = await api.getDepartments();
    try {
      const students = await api.getStudents();
      const mapped = list.map(dept => {
        const total = students.filter(s => s.departmentId === dept.id || s.departmentName === dept.name || s.departmentCode === dept.code).length;
        return { ...dept, totalStudents: total };
      });
      setDepartments(mapped);
    } catch (e) {
      console.error("Failed to fetch students count", e);
      setDepartments(list);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    await api.addDepartment({ name, code });
    setName('');
    setCode('');
    setShowAddModal(false);
    loadData();
  };

  const filteredDepts = departments.filter(dept => 
    dept.name.toLowerCase().includes(search.toLowerCase()) ||
    dept.code.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="view-container">
      <div className="view-header">
        <div className="search-wrapper">
          <Search size={18} className="search-icon" />
          <input
            type="text"
            placeholder="Search departments..."
            className="search-input"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <div className="view-actions">
          <button className="btn btn-primary" onClick={() => setShowAddModal(true)}>
            <Plus size={16} />
            <span>Add Department</span>
          </button>
        </div>
      </div>

      <div className="card-panel">
        <div className="table-responsive">
          <table className="custom-table">
            <thead>
              <tr>
                <th>#</th>
                <th>Department Name</th>
                <th>Department Code</th>
                <th>Total Students</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredDepts.map((dept, i) => (
                <tr key={dept.id}>
                  <td>{i + 1}</td>
                  <td style={{ fontWeight: 600 }}>{dept.name}</td>
                  <td><span className="badge badge-info">{dept.code}</span></td>
                  <td>{dept.totalStudents}</td>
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
              <h3>Add Department</h3>
              <button className="btn-icon" onClick={() => setShowAddModal(false)}>
                <X size={18} />
              </button>
            </div>
            <form onSubmit={handleSave}>
              <div className="modal-body">
                <div className="form-group">
                  <label className="form-label">Department Name *</label>
                  <input
                    type="text"
                    className="form-control"
                    placeholder="e.g. Computer Science Engineering"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Department Code *</label>
                  <input
                    type="text"
                    className="form-control"
                    placeholder="e.g. CSE"
                    value={code}
                    onChange={(e) => setCode(e.target.value)}
                    required
                  />
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setShowAddModal(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  Save Department
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
