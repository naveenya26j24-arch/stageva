import { Link } from 'react-router-dom';
import { Home } from 'lucide-react';

export default function NotFoundPage() {
  return (
    <div className="container">
      <div className="empty-state">
        <h1>Page not found</h1>
        <p className="muted-text" style={{ marginBottom: '1.25rem' }}>
          The Stageva route you visited does not exist. Return to the main dashboard or explorer.
        </p>
        <Link to="/" className="btn btn-primary">
          <Home size={16} />
          <span>Back to Overview</span>
        </Link>
      </div>
    </div>
  );
}
