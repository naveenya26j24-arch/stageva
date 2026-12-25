import { useCallback, useEffect, useState } from 'react';
import {
  ShieldCheck,
  Users,
  Compass,
  BookOpen,
  CalendarCheck2,
  Trash2,
  UserCog,
} from 'lucide-react';
import { adminService } from '../services/adminService';
import { folkFormService } from '../services/folkFormService';
import { useAuth } from '../context/AuthContext';
import { Card } from '../components/common/Card';
import { StatCard } from '../components/common/StatCard';
import { Button } from '../components/common/Button';
import { Badge } from '../components/common/Badge';
import { LoadingSpinner } from '../components/common/LoadingSpinner';
import './AdminDashboardPage.css';

export function AdminDashboardPage({ showToast }) {
  const { user: currentUser } = useAuth();
  const [tab, setTab] = useState('users');
  const [overview, setOverview] = useState(null);
  const [users, setUsers] = useState([]);
  const [folkForms, setFolkForms] = useState([]);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('All');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [overviewRes, usersRes, formsRes] = await Promise.all([
        adminService.getOverview(),
        adminService.listUsers({ search, role: roleFilter }),
        folkFormService.list(),
      ]);
      setOverview(overviewRes.data);
      setUsers(usersRes.data || []);
      setFolkForms(formsRes.data || []);
    } catch (err) {
      setError(err.message || 'Unable to load admin dashboard.');
    } finally {
      setLoading(false);
    }
  }, [search, roleFilter]);

  useEffect(() => {
    const timer = setTimeout(loadData, 160);
    return () => clearTimeout(timer);
  }, [loadData]);

  async function handleToggleRole(target) {
    const nextRole = target.role === 'admin' ? 'user' : 'admin';
    try {
      const res = await adminService.updateUser(target._id, { role: nextRole });
      setUsers((prev) => prev.map((u) => (u._id === target._id ? res.data : u)));
      if (showToast) showToast(`Updated ${target.name} to ${nextRole}.`, 'success');
    } catch (err) {
      if (showToast) showToast(err.message, 'error');
    }
  }

  async function handleToggleActive(target) {
    const nextActive = !target.isActive;
    try {
      const res = await adminService.updateUser(target._id, { isActive: nextActive });
      setUsers((prev) => prev.map((u) => (u._id === target._id ? res.data : u)));
      if (showToast) {
        showToast(`${target.name} ${nextActive ? 'reactivated' : 'suspended'}.`, 'success');
      }
    } catch (err) {
      if (showToast) showToast(err.message, 'error');
    }
  }

  async function handleDeleteUser(target) {
    if (!window.confirm(`Delete account ${target.email}?`)) return;
    try {
      await adminService.deleteUser(target._id);
      setUsers((prev) => prev.filter((u) => u._id !== target._id));
      if (showToast) showToast(`Removed ${target.email}.`, 'success');
    } catch (err) {
      if (showToast) showToast(err.message, 'error');
    }
  }

  async function handleDeleteFolkForm(form) {
    if (!window.confirm(`Remove "${form.title}" from the library?`)) return;
    try {
      await adminService.deleteFolkForm(form._id);
      setFolkForms((prev) => prev.filter((f) => f._id !== form._id));
      if (showToast) showToast(`Removed ${form.title}.`, 'success');
    } catch (err) {
      if (showToast) showToast(err.message, 'error');
    }
  }

  const counts = overview?.counts || {
    totalUsers: 0,
    adminUsers: 0,
    folkFormsCount: 0,
    plansCount: 0,
    guidesCount: 0,
  };

  return (
    <div className="container page-section stack-lg">
      <div className="page-header" style={{ marginBottom: 0 }}>
        <div>
          <span className="page-eyebrow">
            <ShieldCheck size={14} /> Administrator Console
          </span>
          <h1 className="page-title">Stageva Admin Dashboard</h1>
          <p className="page-subtitle">
            Manage user roles, account status, and curated Indian folk performance content.
          </p>
        </div>
        <Badge variant="warning">Signed in as {currentUser?.role || 'admin'}</Badge>
      </div>

      {error ? <div className="error-banner">{error}</div> : null}

      <div className="grid-stats">
        <StatCard
          label="Total Users"
          value={counts.totalUsers}
          hint={`${counts.adminUsers} admin(s)`}
          icon={Users}
        />
        <StatCard
          label="Folk Forms"
          value={counts.folkFormsCount}
          hint="Library traditions"
          icon={Compass}
        />
        <StatCard
          label="Performance Plans"
          value={counts.plansCount}
          hint="Saved across users"
          icon={CalendarCheck2}
        />
        <StatCard
          label="Learning Guides"
          value={counts.guidesCount}
          hint="Published resources"
          icon={BookOpen}
        />
      </div>

      <div className="admin-page-tabs" role="tablist">
        <Button
          variant={tab === 'users' ? 'primary' : 'outline'}
          size="sm"
          onClick={() => setTab('users')}
        >
          <Users size={15} />
          <span>Manage Users</span>
        </Button>
        <Button
          variant={tab === 'content' ? 'primary' : 'outline'}
          size="sm"
          onClick={() => setTab('content')}
        >
          <Compass size={15} />
          <span>Manage Folk Content</span>
        </Button>
      </div>

      {loading ? (
        <LoadingSpinner label="Loading admin console..." />
      ) : tab === 'users' ? (
        <Card>
          <div style={{ padding: 20 }} className="stack-md">
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, justifyContent: 'space-between' }}>
              <input
                className="form-input"
                style={{ maxWidth: 300 }}
                type="search"
                placeholder="Search users by name or email..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
              <select
                className="form-select"
                style={{ maxWidth: 180 }}
                value={roleFilter}
                onChange={(e) => setRoleFilter(e.target.value)}
              >
                <option value="All">All Roles</option>
                <option value="user">Users</option>
                <option value="admin">Admins</option>
              </select>
            </div>

            <div className="admin-table-wrap">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Email</th>
                    <th>Role</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map((u) => {
                    const isSelf = u._id === currentUser?._id;
                    return (
                      <tr key={u._id}>
                        <td><strong>{u.name}</strong></td>
                        <td>{u.email}</td>
                        <td>
                          <Badge variant={u.role === 'admin' ? 'warning' : 'info'}>
                            {u.role}
                          </Badge>
                        </td>
                        <td>
                          <Badge variant={u.isActive ? 'success' : 'danger'}>
                            {u.isActive ? 'Active' : 'Suspended'}
                          </Badge>
                        </td>
                        <td>
                          <div className="admin-row-actions">
                            <Button
                              variant="outline"
                              size="sm"
                              disabled={isSelf}
                              onClick={() => handleToggleRole(u)}
                            >
                              <UserCog size={14} />
                              <span>{u.role === 'admin' ? 'Set User' : 'Make Admin'}</span>
                            </Button>
                            <Button
                              variant="secondary"
                              size="sm"
                              disabled={isSelf}
                              onClick={() => handleToggleActive(u)}
                            >
                              {u.isActive ? 'Suspend' : 'Activate'}
                            </Button>
                            <Button
                              variant="danger"
                              size="sm"
                              disabled={isSelf}
                              onClick={() => handleDeleteUser(u)}
                              aria-label={`Delete ${u.email}`}
                            >
                              <Trash2 size={14} />
                            </Button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </Card>
      ) : (
        <Card>
          <div style={{ padding: 20 }} className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Title</th>
                  <th>Category</th>
                  <th>Region</th>
                  <th>Difficulty</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {folkForms.map((f) => (
                  <tr key={f._id}>
                    <td><strong>{f.title}</strong></td>
                    <td>{f.category}</td>
                    <td>{f.region}</td>
                    <td><Badge variant="outline">{f.difficulty}</Badge></td>
                    <td>
                      <Button
                        variant="danger"
                        size="sm"
                        onClick={() => handleDeleteFolkForm(f)}
                      >
                        <Trash2 size={14} />
                        <span>Remove</span>
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}
    </div>
  );
}
