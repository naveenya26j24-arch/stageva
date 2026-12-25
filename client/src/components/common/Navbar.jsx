import { useState } from 'react';
import { NavLink, Link } from 'react-router-dom';
import {
  Home,
  Compass,
  BookOpen,
  CalendarCheck2,
  User,
  Menu,
  X,
  LogIn,
  ShieldCheck,
} from 'lucide-react';
import FolkIcon from './FolkIcon';
import ThemeToggle from './ThemeToggle';
import { NotificationCenter } from './NotificationCenter';
import { useAuth } from '../../context/AuthContext';
import './Navbar.css';

const NAV_ITEMS = [
  { to: '/', label: 'Home', shortLabel: 'Home', icon: Home, end: true },
  { to: '/explore', label: 'Folk Library', shortLabel: 'Library', icon: Compass },
  { to: '/guides', label: 'Learning', shortLabel: 'Learn', icon: BookOpen },
  { to: '/planner', label: 'Planner', shortLabel: 'Planner', icon: CalendarCheck2 },
  { to: '/profile', label: 'Profile', shortLabel: 'Profile', icon: User },
];

export function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const { isAuthenticated, isAdmin, user } = useAuth();

  return (
    <>
      <header className="navbar">
        <div className="container navbar__inner">
          <Link to="/" className="navbar__brand" onClick={() => setMenuOpen(false)}>
            <span className="navbar__logo" aria-hidden="true">
              <FolkIcon name="diya" size={20} />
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
                <Icon size={16} aria-hidden="true" />
                <span>{label}</span>
              </NavLink>
            ))}
          </nav>

          <div className="navbar__actions">
            <NotificationCenter />
            <ThemeToggle compact />
            {isAdmin ? (
              <Link to="/admin" className="navbar__auth-pill" title="Admin Console">
                <ShieldCheck size={14} aria-hidden="true" />
                <span>Admin</span>
              </Link>
            ) : null}
            {!isAuthenticated ? (
              <Link to="/login" className="navbar__auth-pill">
                <LogIn size={14} aria-hidden="true" />
                <span>Sign In</span>
              </Link>
            ) : (
              <Link to="/profile" className="navbar__auth-pill" title={user?.email}>
                <User size={14} aria-hidden="true" />
                <span>{user?.name?.split(' ')[0] || 'Account'}</span>
              </Link>
            )}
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
        </div>
      </header>

      <nav className="mobile-bottom-nav" aria-label="Mobile Bottom Navigation">
        {NAV_ITEMS.map(({ to, shortLabel, end, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            className={({ isActive }) =>
              `mobile-bottom-nav__item ${isActive ? 'mobile-bottom-nav__item--active' : ''}`
            }
          >
            <span className="mobile-bottom-nav__pill">
              <Icon size={18} aria-hidden="true" />
            </span>
            <span className="mobile-bottom-nav__label">{shortLabel}</span>
          </NavLink>
        ))}
      </nav>
    </>
  );
}
