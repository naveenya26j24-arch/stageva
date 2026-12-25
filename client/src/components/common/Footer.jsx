import { Link } from 'react-router-dom';
import './Footer.css';

export function Footer() {
  return (
    <footer className="footer">
      <div className="container footer__inner">
        <div>
          <div className="footer__brand">Stageva</div>
          <p className="footer__copy">
            Bringing scattered folk performance traditions, stagecraft guides, and rehearsal
            planning together in one place for learners.
          </p>
        </div>

        <div className="footer__links">
          <Link to="/explore">Explore Folk Forms</Link>
          <Link to="/planner">Performance Planner</Link>
          <Link to="/guides">Stagecraft Guides</Link>
          <Link to="/feedback">Send Feedback</Link>
        </div>
      </div>
    </footer>
  );
}
