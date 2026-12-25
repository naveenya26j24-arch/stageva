import { Link, useLocation } from 'react-router-dom';
import { Lock, ArrowRight } from 'lucide-react';
import { Card } from '../components/common/Card';
import { Button } from '../components/common/Button';
import FolkIcon from '../components/common/FolkIcon';

export function AuthAccessPage() {
  const location = useLocation();
  const redirectTarget = location.state?.from || '/profile';

  return (
    <div className="container page-section" style={{ display: 'grid', placeItems: 'center' }}>
      <Card accentColor="#b8432b" className="stack-md" style={{ maxWidth: 460 }}>
        <div style={{ padding: '28px' }} className="stack-md">
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <span
              style={{
                width: 44,
                height: 44,
                borderRadius: 12,
                display: 'grid',
                placeItems: 'center',
                background: 'var(--brand-primary-soft)',
                color: 'var(--brand-primary)',
              }}
            >
              <FolkIcon name="diya" size={22} />
            </span>
            <div>
              <h1 style={{ fontSize: '1.65rem' }}>Account Required</h1>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
                Sign in to access {redirectTarget}
              </p>
            </div>
          </div>

          <p style={{ color: 'var(--text-secondary)' }}>
            This section is protected by Stageva authentication. Sign in or create an account to
            manage your folk performance profile, bookmarks, and saved plans.
          </p>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
            <Link to="/register">
              <Button variant="primary">
                <Lock size={16} />
                <span>Create Account</span>
                <ArrowRight size={16} />
              </Button>
            </Link>
            <Link to="/explore">
              <Button variant="outline">Browse Library</Button>
            </Link>
          </div>
        </div>
      </Card>
    </div>
  );
}
