import { useEffect, useState } from 'react';
import { NavLink, Link } from 'react-router-dom';
import { Compass, CalendarCheck2, BookOpen, Home, Menu, X } from 'lucide-react';
import { stagevaApi } from '../../api/client';

const navItems = [
  { to: '/', label: 'Overview', icon: Home, end: true },
  { to: '/explore', label: 'Folk Explorer', icon: Compass },
  { to: '/planner', label: 'Performance Planner', icon: CalendarCheck2 },
  { to: '/resources', label: 'Stage Guides', icon: BookOpen },
];

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [apiOnline, setApiOnline] = useState(true);

  useEffect(() => {
    let active = true;
    stagevaApi
      .getHealth()
      .then((res) => {
        if (active) {
          setApiOnline(res.database === 'connected');
        }
      })
      .catch(() => {
        if (active) setApiOnline(false);
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <header className="navbar">
      <div className="container">
        <div className="navbar-inner">
          <Link to="/" className="brand-link" onClick={() => setMenuOpen(false)}>
            <span className="brand-mark" aria-hidden="true">
              S
            </span>
            <span>
              <span className="brand-name">Stageva</span>
              <span className="brand-tag">Folk Performance Explorer &amp; Planner</span>
            </span>
          </Link>

          <nav className="nav-links nav-right-desktop" aria-label="Primary navigation">
            {navItems.map(({ to, label, icon: Icon, end }) => (
              <NavLink
                key={to}
                to={to}
                end={end}
                className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}
              >
                <Icon size={16} />
                <span>{label}</span>
              </NavLink>
            ))}
          </nav>

          <div className="row-wrap">
            <span
              className="nav-status-pill nav-right-desktop"
              title={apiOnline ? 'MongoDB & Express API connected' : 'Backend API offline'}
            >
              <span className={`status-dot ${apiOnline ? '' : 'offline'}`} />
              {apiOnline ? 'DB Live' : 'API Offline'}
            </span>
            <button
              type="button"
              className="nav-toggle"
              onClick={() => setMenuOpen((prev) => !prev)}
              aria-label="Toggle navigation menu"
              aria-expanded={menuOpen}
            >
              {menuOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>

        {menuOpen ? (
          <nav className="nav-mobile-drawer" aria-label="Mobile navigation">
            {navItems.map(({ to, label, icon: Icon, end }) => (
              <NavLink
                key={to}
                to={to}
                end={end}
                onClick={() => setMenuOpen(false)}
                className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}
              >
                <Icon size={16} />
                <span>{label}</span>
              </NavLink>
            ))}
          </nav>
        ) : null}
      </div>
    </header>
  );
}
