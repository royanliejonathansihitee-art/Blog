import { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Link, useLocation } from 'react-router-dom';
import Dashboard from './components/Dashboard.jsx';
import Reports from './components/Reports.jsx';
import Goals from './components/Goals.jsx';
import Wallets from './components/Wallets.jsx';

const navLinks = [
  { to: '/', label: 'Overview' },
  { to: '/reports', label: 'Reports' },
  { to: '/wallets', label: 'Accounts' },
  { to: '/goals', label: 'Goals' },
];

function Navbar({ theme, toggleTheme }) {
  const location = useLocation();
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 10);
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <>
      <style>{`
        .navbar {
          position: sticky;
          top: 0;
          z-index: 100;
          font-family: 'DM Sans', sans-serif;
          background: var(--bg-card);
          border-bottom: 1px solid var(--border-color);
          transition: box-shadow 0.3s ease;
        }
        .navbar.scrolled {
          box-shadow: 0 2px 20px rgba(28,43,30,0.08);
        }
        .nav-inner {
          max-width: 1280px;
          margin: 0 auto;
          padding: 0 28px;
          height: 64px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 24px;
        }

        /* LOGO */
        .nav-logo {
          display: flex;
          align-items: center;
          gap: 10px;
          text-decoration: none;
          flex-shrink: 0;
        }
        .nav-logo-mark {
          width: 36px;
          height: 36px;
          background: var(--accent);
          border-radius: 10px;
          display: flex;
          align-items: center;
          justify-content: center;
          font-family: 'DM Mono', monospace;
          font-size: 14px;
          font-weight: 500;
          color: #f5f0e8;
          flex-shrink: 0;
        }
        .nav-logo-name {
          font-family: 'DM Mono', monospace;
          font-size: 14px;
          font-weight: 500;
          color: var(--text-main);
          letter-spacing: 0.06em;
          line-height: 1;
        }
        .nav-logo-sub {
          font-size: 9px;
          font-weight: 600;
          letter-spacing: 0.16em;
          text-transform: uppercase;
          color: var(--accent);
          margin-top: 3px;
          display: block;
        }

        /* NAV LINKS */
        .nav-links {
          display: flex;
          align-items: center;
          gap: 2px;
          background: var(--input-bg);
          border: 1px solid var(--border-color);
          border-radius: 14px;
          padding: 4px;
        }
        .nav-link {
          padding: 7px 18px;
          border-radius: 10px;
          font-size: 13px;
          font-weight: 500;
          color: var(--text-muted);
          text-decoration: none;
          transition: all 0.18s ease;
          letter-spacing: 0.01em;
          white-space: nowrap;
        }
        .nav-link:hover {
          color: var(--text-main);
          background: var(--bg-card);
        }
        .nav-link.active {
          background: var(--accent);
          color: #f5f0e8;
          font-weight: 600;
          box-shadow: 0 2px 8px rgba(45,90,53,0.25);
        }

        /* RIGHT CONTROLS */
        .nav-right {
          display: flex;
          align-items: center;
          gap: 10px;
          flex-shrink: 0;
        }
        .nav-divider {
          width: 1px;
          height: 20px;
          background: var(--border-color);
        }

        /* THEME TOGGLE */
        .theme-toggle {
          display: flex;
          align-items: center;
          gap: 8px;
          padding: 7px 12px;
          border-radius: 10px;
          border: 1px solid var(--border-color);
          background: var(--input-bg);
          cursor: pointer;
          transition: all 0.2s;
          font-family: 'DM Sans', sans-serif;
        }
        .theme-toggle:hover { border-color: var(--accent); }
        .theme-label {
          font-size: 11px;
          font-weight: 600;
          letter-spacing: 0.06em;
          text-transform: uppercase;
          color: var(--text-muted);
          min-width: 28px;
        }
        .toggle-track {
          width: 30px;
          height: 16px;
          border-radius: 99px;
          display: flex;
          align-items: center;
          padding: 2px;
          transition: background 0.25s;
        }
        .toggle-thumb {
          width: 12px;
          height: 12px;
          background: white;
          border-radius: 50%;
          box-shadow: 0 1px 3px rgba(0,0,0,0.2);
          transition: transform 0.25s;
          flex-shrink: 0;
        }

        /* AVATAR */
        .nav-avatar {
          width: 34px;
          height: 34px;
          border-radius: 10px;
          background: var(--accent);
          display: flex;
          align-items: center;
          justify-content: center;
          font-family: 'DM Mono', monospace;
          font-size: 13px;
          font-weight: 500;
          color: #f5f0e8;
          cursor: pointer;
          flex-shrink: 0;
          transition: opacity 0.2s;
        }
        .nav-avatar:hover { opacity: 0.85; }

        /* SCROLL TOP */
        .scroll-top-btn {
          position: fixed;
          bottom: 28px;
          right: 28px;
          width: 40px;
          height: 40px;
          background: var(--accent);
          border: none;
          border-radius: 12px;
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          z-index: 50;
          transition: all 0.2s;
          box-shadow: 0 4px 16px rgba(45,90,53,0.3);
        }
        .scroll-top-btn:hover { opacity: 0.85; transform: translateY(-2px); }
        .scroll-top-btn:active { transform: scale(0.95); }

        /* FOOTER */
        .app-footer {
          border-top: 1px solid var(--border-color);
          padding: 20px 28px;
          font-family: 'DM Sans', sans-serif;
        }
        .app-footer-inner {
          max-width: 1280px;
          margin: 0 auto;
          display: flex;
          justify-content: space-between;
          align-items: center;
        }
      `}</style>

      <nav className={`navbar ${scrolled ? 'scrolled' : ''}`}>
        <div className="nav-inner">

          {/* LOGO */}
          <Link to="/" className="nav-logo">
            <div className="nav-logo-mark">R</div>
            <div style={{ display: 'flex', flexDirection: 'column', lineHeight: 1 }}>
              <span className="nav-logo-name">ROY.IO</span>
              <span className="nav-logo-sub">Finance</span>
            </div>
          </Link>

          {/* LINKS */}
          <div className="nav-links">
            {navLinks.map(({ to, label }) => {
              const isActive = to === '/' ? location.pathname === '/' : location.pathname.startsWith(to);
              return (
                <Link key={to} to={to} className={`nav-link ${isActive ? 'active' : ''}`}>
                  {label}
                </Link>
              );
            })}
          </div>

          {/* RIGHT */}
          <div className="nav-right">
            <button className="theme-toggle" onClick={toggleTheme}>
              <span className="theme-label">{theme === 'light' ? 'Light' : 'Dark'}</span>
              <div className="toggle-track" style={{ background: theme === 'dark' ? 'var(--accent)' : '#c8bfaf' }}>
                <div className="toggle-thumb" style={{ transform: theme === 'dark' ? 'translateX(14px)' : 'translateX(0)' }}></div>
              </div>
            </button>
            <div className="nav-divider"></div>
            <div className="nav-avatar" title="Roy">R</div>
          </div>

        </div>
      </nav>
    </>
  );
}

function App() {
  const [theme, setTheme] = useState(localStorage.getItem('theme') || 'light');

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('theme', theme);
  }, [theme]);

  const toggleTheme = () => setTheme(prev => prev === 'light' ? 'dark' : 'light');

  return (
    <Router>
      <div style={{ minHeight: '100vh', backgroundColor: 'var(--bg-main)', color: 'var(--text-main)', fontFamily: 'DM Sans, sans-serif', transition: 'background 0.3s, color 0.3s' }}>

        <Navbar theme={theme} toggleTheme={toggleTheme} />

        <main>
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/reports" element={<Reports />} />
            <Route path="/goals" element={<Goals />} />
            <Route path="/wallets" element={<Wallets />} />
          </Routes>
        </main>

        {/* SCROLL TOP */}
        <button className="scroll-top-btn" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })} title="Back to top"
          style={{ fontFamily: 'DM Sans, sans-serif' }}>
          <span style={{ fontSize: '16px', color: '#f5f0e8' }}>↑</span>
        </button>

        {/* FOOTER */}
        <footer className="app-footer">
          <div className="app-footer-inner">
            <span style={{ fontSize: '12px', color: 'var(--text-muted)', fontWeight: '500' }}>
              © 2026 ROY.IO — Personal Finance
            </span>
            <span style={{ fontSize: '11px', color: 'var(--text-muted)', fontFamily: 'DM Mono, monospace' }}>
              v1.0.0
            </span>
          </div>
        </footer>

      </div>
    </Router>
  );
}

export default App;
