import { useNavigate } from 'react-router-dom';
import { User, LogOut } from 'lucide-react';
import { Card } from '../components/common/Card';
import { Button } from '../components/common/Button';
import { Badge } from '../components/common/Badge';
import { useAuth } from '../context/AuthContext';

export function ProfilePage({ showToast }) {
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  async function handleSignOut() {
    await logout();
    if (showToast) {
      showToast('Signed out cleanly.', 'success');
    }
    navigate('/login', { replace: true });
  }

  return (
    <div className="container page-section stack-lg">
      <div className="page-header">
        <div>
          <span className="page-eyebrow">
            <User size={14} /> Account Workspace
          </span>
          <h1 className="page-title">Member Profile</h1>
          <p className="page-subtitle">
            Manage your Stageva identity, saved folk bookmarks, and ensemble preferences.
          </p>
        </div>

        <Button variant="outline" onClick={handleSignOut}>
          <LogOut size={16} />
          <span>Sign Out</span>
        </Button>
      </div>

      <Card accentColor="#b8432b">
        <div style={{ padding: 24 }} className="stack-sm">
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <h2 style={{ fontSize: '1.5rem' }}>{user?.name || 'Stageva Member'}</h2>
            <Badge variant="info">{user?.role || 'user'}</Badge>
          </div>
          <p style={{ color: 'var(--text-secondary)' }}>{user?.email || 'No email set'}</p>
        </div>
      </Card>
    </div>
  );
}
