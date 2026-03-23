import { useState } from 'react';
import Header from './components/Header';
import FileComplaint from './pages/FileComplaint';
import CheckStatus from './pages/CheckStatus';
import Dashboard from './pages/Dashboard';
import VapiButton from './components/VapiButton';
import './App.css';

export default function App() {
  const [page, setPage] = useState('home');

  return (
    <div className="app">
      <Header page={page} setPage={setPage} />
      <main className="main-content">
        {page === 'home' && <HomePage setPage={setPage} />}
        {page === 'file' && <FileComplaint />}
        {page === 'status' && <CheckStatus />}
        {page === 'dashboard' && <Dashboard />}
      </main>
      <footer className="footer">
        <span>© 2024 Municipal Corporation of Delhi</span>
        <span>Helpline: 1800-XXX-XXXX</span>
      </footer>
      <VapiButton />
    </div>
  );
}

function HomePage({ setPage }) {
  return (
    <div className="home">
      <div className="hero">
        <div className="hero-badge">नागरिक सेवा पोर्टल</div>
        <h1>MCD Complaint<br />Management System</h1>
        <p>Register complaints, track status, and get resolutions for civic issues across Delhi</p>
      </div>
      <div className="home-cards">
        <div className="home-card card--red" onClick={() => setPage('file')}>
          <div className="card-icon">📝</div>
          <h3>File a Complaint</h3>
          <p>Register a new complaint about garbage, roads, water, street lights, or other civic issues</p>
          <span className="card-cta">Register Now →</span>
        </div>
        <div className="home-card card--blue" onClick={() => setPage('status')}>
          <div className="card-icon">🔍</div>
          <h3>Check Status</h3>
          <p>Track the progress of your existing complaint using your Complaint ID</p>
          <span className="card-cta">Track Now →</span>
        </div>
        <div className="home-card card--green" onClick={() => setPage('dashboard')}>
          <div className="card-icon">📊</div>
          <h3>Admin Dashboard</h3>
          <p>View all complaints, filter by status or type, and update resolution status</p>
          <span className="card-cta">Open Dashboard →</span>
        </div>
      </div>
      <div className="stats-bar">
        <div className="stat-item">
          <span className="stat-num">8</span>
          <span className="stat-label">Issue Categories</span>
        </div>
        <div className="stat-divider" />
        <div className="stat-item">
          <span className="stat-num">24/7</span>
          <span className="stat-label">Online Registration</span>
        </div>
        <div className="stat-divider" />
        <div className="stat-item">
          <span className="stat-num">VAPI</span>
          <span className="stat-label">Voice Agent Ready</span>
        </div>
      </div>
    </div>
  );
}
