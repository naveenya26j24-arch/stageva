import { useState } from 'react';
import { NavLink, Link } from 'react-router-dom';
import { Compass, CalendarCheck2, BookOpen, Menu, X, Sparkles } from 'lucide-react';
import './Navbar.css';

const NAV_ITEMS = [
  { to: '/', label: 'Home', end: true },
  { to: '/explore', label: 'Explore Folk Forms', icon: Compass },
  { to: '/planner', label: 'Performance Planner', icon: CalendarCheck2 },
  { to: '/guides', label: 'Stagecraft Guides', icon: BookOpen },
];

export function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="navbar">
      <div className="container navbar__inner">
        <Link to="/" className="navbar__brand" onClick={() => setMenuOpen(false)}>
          <span className="navbar__logo" aria-hidden="true">
            <Sparkles size={18} />
          </span>
          <span className="navbar__wordmark">
            <span className="navbar__title">Stageva</span>
            <span className="navbar__tag">Folk Performance Hub</span>
          </span>
        </Link>

        <nav className={`navbar__nav ${menuOpen ? 'navbar__nav--open' : ''}`} aria-label="Main">
          {NAV_ITEMS.map(({ to, label, end, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                `navbar__link ${isActive ? 'navbar__link--active' : ''}`
              }
              onClick={() => setMenuOpen(false)}
            >
              {Icon && <Icon size={16} aria-hidden="true" />}
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>

        <button
          type="button"
          className="navbar__toggle"
          onClick={() => setMenuOpen((prev) => !prev)}
          aria-expanded={menuOpen}
          aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
        >
          {menuOpen ? <X size={22} /> : <Menu size={22} />}
        </button>
      </div>
    </header>
  );
}
