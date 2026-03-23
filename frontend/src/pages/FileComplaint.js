import { useState } from 'react';
import { createComplaint } from '../services/api';

const ISSUE_TYPES = [
  { value: 'garbage', label: '🗑️ Garbage / Solid Waste' },
  { value: 'road', label: '🛣️ Road / Pothole' },
  { value: 'water', label: '💧 Water Supply' },
  { value: 'street_light', label: '💡 Street Light' },
  { value: 'sewage', label: '🚰 Sewage / Drainage' },
  { value: 'park', label: '🌳 Park / Horticulture' },
  { value: 'noise', label: '🔊 Noise Pollution' },
  { value: 'other', label: '📋 Other' },
];

export default function FileComplaint() {
  const [form, setForm] = useState({
    issue_type: '',
    location: '',
    description: '',
    contact_number: '',
  });
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(null);
  const [error, setError] = useState('');

  const handleChange = (e) => {
    setForm(prev => ({ ...prev, [e.target.name]: e.target.value }));
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.issue_type || !form.location || !form.description) {
      setError('Please fill in all required fields.');
      return;
    }
    setLoading(true);
    setError('');
    try {
      const { data } = await createComplaint(form);
      setSuccess(data);
      setForm({ issue_type: '', location: '', description: '', contact_number: '' });
    } catch (err) {
      setError(err.response?.data?.error || 'Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div style={{ animation: 'fadeIn 0.4s ease' }}>
        <div className="page-header">
          <h2>Complaint Registered</h2>
        </div>
        <div className="success-box">
          <h3>✅ Your complaint has been registered!</h3>
          <p style={{ fontSize: 14, color: '#555', marginBottom: 12 }}>Please save your Complaint ID for future reference:</p>
          <div className="id-badge">{success.complaint_id}</div>
          <div className="success-detail">Department assigned: <strong>{success.department}</strong></div>
          <div className="success-detail">Status: <strong>Registered</strong></div>
          <div className="success-detail">You can track your complaint using the Check Status page.</div>
          <button
            className="btn btn-secondary"
            style={{ marginTop: 20 }}
            onClick={() => setSuccess(null)}
          >
            File Another Complaint
          </button>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="page-header">
        <h2>File a Complaint</h2>
        <p>Submit a new civic complaint to the Municipal Corporation of Delhi</p>
      </div>
      <div className="card">
        <form onSubmit={handleSubmit}>
          <div className="form-grid">
            <div className="form-group">
              <label>Issue Type *</label>
              <select name="issue_type" value={form.issue_type} onChange={handleChange} required>
                <option value="">Select issue type...</option>
                {ISSUE_TYPES.map(t => (
                  <option key={t.value} value={t.value}>{t.label}</option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label>Contact Number</label>
              <input
                name="contact_number"
                value={form.contact_number}
                onChange={handleChange}
                placeholder="Your mobile number (optional)"
                type="tel"
              />
            </div>
            <div className="form-group full">
              <label>Location / Address *</label>
              <input
                name="location"
                value={form.location}
                onChange={handleChange}
                placeholder="e.g. Near Lal Kuan Metro, Shahdara, Delhi - 110032"
                required
              />
            </div>
            <div className="form-group full">
              <label>Description *</label>
              <textarea
                name="description"
                value={form.description}
                onChange={handleChange}
                placeholder="Describe the issue in detail..."
                required
              />
            </div>
          </div>
          {error && <div className="error-box">{error}</div>}
          <div style={{ marginTop: 24 }}>
            <button className="btn btn-primary" type="submit" disabled={loading}>
              {loading ? <><span className="spinner" /> Submitting...</> : '📝 Submit Complaint'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
