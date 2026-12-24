import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container footer-inner">
        <div>
          <strong>Stageva</strong> — Unified Folk Performance Knowledge Base &amp; Rehearsal Planner.
        </div>
        <div className="row-wrap">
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
