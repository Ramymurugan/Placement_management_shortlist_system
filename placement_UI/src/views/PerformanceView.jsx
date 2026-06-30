import React, { useEffect, useState } from 'react';
import { api } from '../services/api';
import { Search, Filter, Download, Star } from 'lucide-react';

export default function PerformanceView() {
  const [performance, setPerformance] = useState([]);
  const [batches, setBatches] = useState([]);
  const [selectedBatch, setSelectedBatch] = useState('All');
  const [search, setSearch] = useState('');

  const loadData = async () => {
    const data = await api.getPerformance();
    setPerformance(data);

    const bat = await api.getBatches();
    setBatches(bat);
  };

  useEffect(() => {
    loadData();
  }, []);

  const getScoreColor = (score) => {
    if (score >= 90) return 'var(--color-placed)';
    if (score >= 80) return 'var(--color-info)';
    if (score >= 70) return 'var(--color-pending)';
    return 'var(--color-rejected)';
  };

  // Filter based on search and batch
  const filteredPerformance = performance.filter(p => {
    const matchesSearch = p.name.toLowerCase().includes(search.toLowerCase()) || p.rollNumber.toLowerCase().includes(search.toLowerCase());
    const matchesBatch = selectedBatch === 'All' || p.batchName === selectedBatch;
    return matchesSearch && matchesBatch;
  });

  return (
    <div className="view-container">
      {/* Filters Row */}
      <div className="card-panel filters-panel">
        <div className="form-row">
          <div className="form-group">
            <label className="form-label">Training Batch</label>
            <select
              className="form-control"
              value={selectedBatch}
              onChange={(e) => setSelectedBatch(e.target.value)}
            >
              <option value="All">All Batches</option>
              {batches.map(b => (
                <option key={b.id} value={b.name}>{b.name}</option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label className="form-label">Test Type</label>
            <select className="form-control">
              <option>Placement Readiness Test</option>
              <option>Weekly Coding Test</option>
              <option>Aptitude General Assessment</option>
            </select>
          </div>

          <div className="form-group">
            <label className="form-label">Select Test</label>
            <select className="form-control">
              <option>Test 01 - Coding & QA</option>
              <option>Test 02 - Technical Domain</option>
              <option>Test 03 - Communication Mock</option>
            </select>
          </div>
        </div>

        <div className="filters-footer">
          <div className="search-wrapper">
            <Search size={18} className="search-icon" />
            <input
              type="text"
              placeholder="Search by student..."
              className="search-input"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <button className="btn btn-secondary">
            <Download size={16} />
            <span>Export CSV</span>
          </button>
        </div>
      </div>

      {/* Spreadsheet grid */}
      <div className="card-panel">
        <div className="table-responsive">
          <table className="custom-table">
            <thead>
              <tr>
                <th>Register No</th>
                <th>Student Name</th>
                <th>Coding (100)</th>
                <th>Aptitude (100)</th>
                <th>Communication (100)</th>
                <th>Technical (100)</th>
                <th>Avg Score (%)</th>
                <th>Performance Status</th>
              </tr>
            </thead>
            <tbody>
              {filteredPerformance.map((p) => (
                <tr key={p.id}>
                  <td style={{ fontWeight: 700 }}>{p.rollNumber}</td>
                  <td>{p.name}</td>
                  <td style={{ fontWeight: 600, color: getScoreColor(p.coding) }}>{p.coding}</td>
                  <td style={{ fontWeight: 600, color: getScoreColor(p.aptitude) }}>{p.aptitude}</td>
                  <td style={{ fontWeight: 600, color: getScoreColor(p.communication) }}>{p.communication}</td>
                  <td style={{ fontWeight: 600, color: getScoreColor(p.technical) }}>{p.technical}</td>
                  <td style={{ fontWeight: 800 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <span>{p.total.toFixed(2)}%</span>
                      <div className="score-mini-bar-bg">
                        <div 
                          className="score-mini-bar-fill" 
                          style={{ 
                            width: `${p.total}%`,
                            backgroundColor: getScoreColor(p.total)
                          }}
                        />
                      </div>
                    </div>
                  </td>
                  <td>
                    <span className={`badge ${
                      p.total >= 90 ? 'badge-placed' :
                      p.total >= 80 ? 'badge-info' :
                      p.total >= 70 ? 'badge-pending' : 'badge-rejected'
                    }`}>
                      {
                        p.total >= 90 ? 'Excellent' :
                        p.total >= 80 ? 'Good' :
                        p.total >= 70 ? 'Average' : 'Needs Review'
                      }
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <style>{`
        .score-mini-bar-bg {
          width: 50px;
          height: 6px;
          background-color: var(--border);
          border-radius: 3px;
          overflow: hidden;
        }

        .score-mini-bar-fill {
          height: 100%;
          border-radius: 3px;
          transition: width 0.8s cubic-bezier(0.175, 0.885, 0.32, 1);
        }
      `}</style>
    </div>
  );
}
