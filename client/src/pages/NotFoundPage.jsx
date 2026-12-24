import { Home } from 'lucide-react';
import Button from '../components/common/Button';
import { EmptyStateIllustration } from '../components/common/FolkIllustrations';

export default function NotFoundPage() {
  return (
    <div className="container anim-enter">
      <div className="empty-state">
        <EmptyStateIllustration />
        <h1>Page not found</h1>
        <p className="muted-text" style={{ marginBottom: '1.25rem' }}>
          The Stageva route you visited does not exist. Return to the main dashboard or explorer.
        </p>
        <Button to="/" variant="filled">
          <Home size={16} />
          <span>Back to Overview</span>
        </Button>
      </div>
    </div>
  );
}
