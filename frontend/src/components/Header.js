export default function Header({ page, setPage }) {
  const navItems = [
    { id: 'home', label: 'Home' },
    { id: 'file', label: 'File Complaint' },
    { id: 'status', label: 'Check Status' },
    { id: 'dashboard', label: 'Dashboard' },
  ];
  return (
    <header className="header">
      <div className="header-brand" onClick={() => setPage('home')}>
        <div className="header-logo">🏛️</div>
        <span className="header-title">MCD <span>Portal</span></span>
      </div>
      <nav className="header-nav">
        {navItems.map(item => (
          <button
            key={item.id}
            className={`nav-btn ${page === item.id ? 'active' : ''}`}
            onClick={() => setPage(item.id)}
          >
            {item.label}
          </button>
        ))}
      </nav>
    </header>
  );
}
