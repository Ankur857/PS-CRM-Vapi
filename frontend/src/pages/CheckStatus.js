import { useState } from 'react';
import { getComplaintStatus } from '../services/api';

const STATUS_LABELS = {
  registered: 'Registered',
  under_review: 'Under Review',
  in_progress: 'In Progress',
  resolved: 'Resolved',
  rejected: 'Rejected',
};

const STATUS_ICONS = {
  registered: '📋',
  under_review: '🔍',
  in_progress: '🔧',
  resolved: '✅',
  rejected: '❌',
};

function StatusBadge({ status }) {
  return (
    <span className={`status-badge status-${status}`}>
      {STATUS_ICONS[status]} {STATUS_LABELS[status]}
    </span>
  );
}

function formatDate(dateStr) {
  return new Date(dateStr).toLocaleString('en-IN', {
    day: '2-digit', month: 'short', year: 'numeric',
    hour: '2-digit', minute: '2-digit',
  });
}

const ISSUE_LABELS = {
  garbage: 'Garbage / Solid Waste',
  road: 'Road / Pothole',
  water: 'Water Supply',
  street_light: 'Street Light',
  sewage: 'Sewage / Drainage',
  park: 'Park / Horticulture',
  noise: 'Noise Pollution',
  other: 'Other',
};

export default function CheckStatus() {
  const [complaintId, setComplaintId] = useState('');
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState(null);
  const [error, setError] = useState('');

  const handleSearch = async (e) => {
    e.preventDefault();
    const id = complaintId.trim().toUpperCase();
    if (!id) return;
    setLoading(true);
    setError('');
    setData(null);
    try {
      const res = await getComplaintStatus(id);
      setData(res.data);
    } catch (err) {
      setError(err.response?.data?.error || 'Complaint not found. Please check the ID.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <div className="page-header">
        <h2>Check Complaint Status</h2>
        <p>Enter your Complaint ID to track the current status</p>
      </div>
      <div className="card">
        <form onSubmit={handleSearch} style={{ display: 'flex', gap: 12, alignItems: 'flex-end' }}>
          <div className="form-group" style={{ flex: 1 }}>
            <label>Complaint ID</label>
            <input
              value={complaintId}
              onChange={e => { setComplaintId(e.target.value); setError(''); setData(null); }}
              placeholder="e.g. MCD-2024-AB12CD"
              style={{ textTransform: 'uppercase', letterSpacing: '0.05em' }}
            />
          </div>
          <button className="btn btn-secondary" type="submit" disabled={loading || !complaintId.trim()}>
            {loading ? <><span className="spinner" /> Searching...</> : '🔍 Track Status'}
          </button>
        </form>
        {error && <div className="error-box">{error}</div>}
      </div>

      {data && (
        <div className="status-card">
          <div className="status-card-header">
            <div>
              <h3>Complaint Details</h3>
              <div className="status-id">{data.complaint_id}</div>
            </div>
            <StatusBadge status={data.status} />
          </div>
          <div className="status-grid">
            <div className="status-field">
              <label>Issue Type</label>
              <div className="value">{ISSUE_LABELS[data.issue_type] || data.issue_type}</div>
            </div>
            <div className="status-field">
              <label>Department</label>
              <div className="value">{data.department || '—'}</div>
            </div>
            <div className="status-field full">
              <label>Location</label>
              <div className="value">{data.location}</div>
            </div>
            <div className="status-field full">
              <label>Description</label>
              <div className="value">{data.description}</div>
            </div>
            <div className="status-field">
              <label>Registered On</label>
              <div className="value">{formatDate(data.created_at)}</div>
            </div>
            <div className="status-field">
              <label>Last Updated</label>
              <div className="value">{formatDate(data.updated_at)}</div>
            </div>
            {data.contact_number && (
              <div className="status-field">
                <label>Contact</label>
                <div className="value">{data.contact_number}</div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
