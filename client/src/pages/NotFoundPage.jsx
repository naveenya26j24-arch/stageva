import { Link } from 'react-router-dom';
import { Compass } from 'lucide-react';
import { Button } from '../components/common/Button';
import { EmptyState } from '../components/common/EmptyState';

export function NotFoundPage() {
  return (
    <div className="container page-section">
      <EmptyState
        icon={Compass}
        title="Page not found"
        description="The Stageva route you requested does not exist. Explore folk traditions or return to your planner."
        action={
          <Link to="/">
            <Button>Return Home</Button>
          </Link>
        }
      />
    </div>
  );
}
