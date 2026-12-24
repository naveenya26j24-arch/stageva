import { Link } from 'react-router-dom';
import FolkIcon from '../common/FolkIcon';

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container footer-inner">
        <div className="row-wrap" style={{ gap: '0.55rem' }}>
          <span style={{ color: 'var(--md-sys-color-primary)', display: 'inline-flex' }}>
            <FolkIcon name="lotus" size={18} />
          </span>
          <span>
            <strong>Stageva</strong> — Indian Folk Performance Explorer &amp; Rehearsal Planner.
          </span>
        </div>
        <div className="row-wrap footer-links">
          <Link to="/explore">Explore Forms</Link>
          <span>•</span>
          <Link to="/planner">Plan Stage Run</Link>
          <span>•</span>
          <Link to="/resources">Stagecraft Guides</Link>
        </div>
      </div>
    </footer>
  );
}
