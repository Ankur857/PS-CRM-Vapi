import { useState, useEffect, useCallback } from 'react';
import { getAllComplaints, updateComplaintStatus } from '../services/api';

const STATUS_LABELS = {
  registered: 'Registered',
  under_review: 'Under Review',
  in_progress: 'In Progress',
  resolved: 'Resolved',
  rejected: 'Rejected',
};

const ISSUE_LABELS = {
  garbage: 'Garbage',
  road: 'Road',
  water: 'Water',
  street_light: 'Street Light',
  sewage: 'Sewage',
  park: 'Park',
  noise: 'Noise',
  other: 'Other',
};

function formatDate(dateStr) {
  return new Date(dateStr).toLocaleDateString('en-IN', {
    day: '2-digit', month: 'short', year: 'numeric',
  });
}

export default function Dashboard() {
  const [complaints, setComplaints] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ status: '', issue_type: '' });
  const [updating, setUpdating] = useState(null);

  const fetchComplaints = useCallback(async () => {
    setLoading(true);
    try {
      const params = {};
      if (filters.status) params.status = filters.status;
      if (filters.issue_type) params.issue_type = filters.issue_type;
      const { data } = await getAllComplaints(params);
      setComplaints(data.complaints);
      setTotal(data.total);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => { fetchComplaints(); }, [fetchComplaints]);

  const handleStatusUpdate = async (complaintId, newStatus) => {
    setUpdating(complaintId);
    try {
      await updateComplaintStatus(complaintId, newStatus);
      setComplaints(prev =>
        prev.map(c => c.complaint_id === complaintId
          ? { ...c, status: newStatus, updated_at: new Date().toISOString() }
          : c
        )
      );
    } catch (err) {
      alert('Failed to update status. Please try again.');
    } finally {
      setUpdating(null);
    }
  };

  return (
    <div>
      <div className="page-header">
        <h2>Admin Dashboard</h2>
        <p>Manage and update status of all registered complaints</p>
      </div>

      <div className="card">
        <div className="dashboard-filters">
          <div className="filter-group">
            <label>Filter by Status</label>
            <select value={filters.status} onChange={e => setFilters(p => ({ ...p, status: e.target.value }))}>
              <option value="">All Statuses</option>
              {Object.entries(STATUS_LABELS).map(([v, l]) => (
                <option key={v} value={v}>{l}</option>
              ))}
            </select>
          </div>
          <div className="filter-group">
            <label>Filter by Issue</label>
            <select value={filters.issue_type} onChange={e => setFilters(p => ({ ...p, issue_type: e.target.value }))}>
              <option value="">All Issues</option>
              {Object.entries(ISSUE_LABELS).map(([v, l]) => (
                <option key={v} value={v}>{l}</option>
              ))}
            </select>
          </div>
          <button className="btn btn-secondary" onClick={fetchComplaints} style={{ alignSelf: 'flex-end' }}>
            🔄 Refresh
          </button>
        </div>

        {loading ? (
          <div className="empty-state">Loading complaints...</div>
        ) : (
          <>
            <div className="total-count">
              Showing <strong>{complaints.length}</strong> of <strong>{total}</strong> complaints
            </div>
            {complaints.length === 0 ? (
              <div className="empty-state">No complaints found for selected filters.</div>
            ) : (
              <div className="table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>Complaint ID</th>
                      <th>Issue</th>
                      <th>Location</th>
                      <th>Department</th>
                      <th>Status</th>
                      <th>Date</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {complaints.map(c => (
                      <tr key={c.complaint_id}>
                        <td><span className="complaint-id">{c.complaint_id}</span></td>
                        <td>{ISSUE_LABELS[c.issue_type] || c.issue_type}</td>
                        <td style={{ maxWidth: 160, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }} title={c.location}>{c.location}</td>
                        <td style={{ fontSize: 12, color: 'var(--gray-600)' }}>{c.department}</td>
                        <td>
                          <span className={`status-badge status-${c.status}`}>
                            {STATUS_LABELS[c.status]}
                          </span>
                        </td>
                        <td style={{ fontSize: 13, color: 'var(--gray-600)' }}>{formatDate(c.created_at)}</td>
                        <td>
                          <div className="actions-cell">
                            {c.status !== 'under_review' && c.status !== 'resolved' && c.status !== 'rejected' && (
                              <button
                                className="btn-sm btn-review"
                                disabled={updating === c.complaint_id}
                                onClick={() => handleStatusUpdate(c.complaint_id, 'under_review')}
                              >Review</button>
                            )}
                            {c.status !== 'in_progress' && c.status !== 'resolved' && c.status !== 'rejected' && (
                              <button
                                className="btn-sm btn-review"
                                disabled={updating === c.complaint_id}
                                onClick={() => handleStatusUpdate(c.complaint_id, 'in_progress')}
                                style={{ background: '#FEF0E7', color: '#7A3A0A' }}
                              >In Progress</button>
                            )}
                            {c.status !== 'resolved' && (
                              <button
                                className="btn-sm btn-resolve"
                                disabled={updating === c.complaint_id}
                                onClick={() => handleStatusUpdate(c.complaint_id, 'resolved')}
                              >Resolve</button>
                            )}
                            {c.status !== 'rejected' && c.status !== 'resolved' && (
                              <button
                                className="btn-sm btn-reject"
                                disabled={updating === c.complaint_id}
                                onClick={() => handleStatusUpdate(c.complaint_id, 'rejected')}
                              >Reject</button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
