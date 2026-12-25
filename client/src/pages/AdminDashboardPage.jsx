import { useCallback, useEffect, useState } from 'react';
import {
  ArcElement,
  BarElement,
  CategoryScale,
  Chart as ChartJS,
  Legend,
  LinearScale,
  Tooltip,
} from 'chart.js';
import { Bar, Doughnut } from 'react-chartjs-2';
import {
  ShieldCheck,
  Users,
  Compass,
  BookOpen,
  CalendarCheck2,
  Trash2,
  UserCog,
  BarChart3,
  MessageSquareHeart,
  Plus,
} from 'lucide-react';
import { adminService } from '../services/adminService';
import { folkFormService } from '../services/folkFormService';
import { resourceService } from '../services/resourceService';
import { feedbackService } from '../services/feedbackService';
import { useAuth } from '../context/AuthContext';
import { Card } from '../components/common/Card';
import { StatCard } from '../components/common/StatCard';
import { Button } from '../components/common/Button';
import { Badge } from '../components/common/Badge';
import { LoadingSpinner } from '../components/common/LoadingSpinner';
import './AdminDashboardPage.css';

ChartJS.register(ArcElement, Tooltip, Legend, CategoryScale, LinearScale, BarElement);

export function AdminDashboardPage({ showToast }) {
  const { user: currentUser } = useAuth();
  const [tab, setTab] = useState('analytics');
  const [overview, setOverview] = useState(null);
  const [analytics, setAnalytics] = useState(null);
  const [users, setUsers] = useState([]);
  const [folkForms, setFolkForms] = useState([]);
  const [guides, setGuides] = useState([]);
  const [feedbackItems, setFeedbackItems] = useState([]);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('All');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [newGuide, setNewGuide] = useState({
    title: '',
    category: 'Stagecraft',
    summary: '',
    content: '',
  });

  const loadData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [overviewRes, analyticsRes, usersRes, formsRes, guidesRes, fbRes] =
        await Promise.all([
          adminService.getOverview(),
          adminService.getAnalytics(),
          adminService.listUsers({ search, role: roleFilter }),
          folkFormService.list(),
          resourceService.listGuides(),
          feedbackService.list(),
        ]);
      setOverview(overviewRes.data);
      setAnalytics(analyticsRes);
      setUsers(usersRes.data || []);
      setFolkForms(formsRes || []);
      setGuides(guidesRes || []);
      setFeedbackItems(fbRes || []);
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

  async function handleCreateGuide(e) {
    e.preventDefault();
    if (!newGuide.title.trim() || !newGuide.summary.trim() || !newGuide.content.trim()) return;
    try {
      const res = await adminService.createGuide(newGuide);
      setGuides((prev) => [res.data, ...prev]);
      setNewGuide({ title: '', category: 'Stagecraft', summary: '', content: '' });
      if (showToast) showToast('Learning material published!', 'success');
    } catch (err) {
      if (showToast) showToast(err.message, 'error');
    }
  }

  async function handleDeleteGuide(guide) {
    if (!window.confirm(`Delete guide "${guide.title}"?`)) return;
    try {
      await adminService.deleteGuide(guide._id);
      setGuides((prev) => prev.filter((g) => g._id !== guide._id));
      if (showToast) showToast('Guide removed.', 'success');
    } catch (err) {
      if (showToast) showToast(err.message, 'error');
    }
  }

  async function handleFeedbackStatus(item, nextStatus) {
    try {
      const updated = await feedbackService.updateStatus(item._id, { status: nextStatus });
      setFeedbackItems((prev) => prev.map((f) => (f._id === item._id ? updated : f)));
      if (showToast) showToast(`Feedback marked ${nextStatus}.`, 'success');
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
    feedbackCount: 0,
    newFeedbackCount: 0,
  };

  const categoryChartData = {
    labels: (analytics?.formsByCategory || []).map((c) => c.name),
    datasets: [
      {
        label: 'Folk Performances',
        data: (analytics?.formsByCategory || []).map((c) => c.count),
        backgroundColor: ['#b8432b', '#1f4e5f', '#d18a22', '#226b48', '#8f2d56'],
        borderRadius: 6,
      },
    ],
  };

  const planChartData = {
    labels: (analytics?.plansByStatus || []).map((p) => p.name),
    datasets: [
      {
        data: (analytics?.plansByStatus || []).map((p) => p.count),
        backgroundColor: ['#82766b', '#d18a22', '#226b48', '#1f4e5f'],
        borderWidth: 0,
      },
    ],
  };

  return (
    <div className="container page-section stack-lg">
      <div className="page-header" style={{ marginBottom: 0 }}>
        <div>
          <span className="page-eyebrow">
            <ShieldCheck size={14} /> Administrator Console
          </span>
          <h1 className="page-title">Stageva Admin &amp; Analytics</h1>
          <p className="page-subtitle">
            Manage users, folk performances, categories, learning materials, feedback, and
            platform analytics.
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
          label="Learning Guides"
          value={counts.guidesCount}
          hint="Articles & stagecraft"
          icon={BookOpen}
        />
        <StatCard
          label="User Feedback"
          value={counts.feedbackCount}
          hint={`${counts.newFeedbackCount} new review(s)`}
          icon={MessageSquareHeart}
        />
      </div>

      <div className="admin-page-tabs" role="tablist">
        <Button
          variant={tab === 'analytics' ? 'primary' : 'outline'}
          size="sm"
          onClick={() => setTab('analytics')}
        >
          <BarChart3 size={15} />
          <span>Analytics</span>
        </Button>
        <Button
          variant={tab === 'users' ? 'primary' : 'outline'}
          size="sm"
          onClick={() => setTab('users')}
        >
          <Users size={15} />
          <span>Users</span>
        </Button>
        <Button
          variant={tab === 'content' ? 'primary' : 'outline'}
          size="sm"
          onClick={() => setTab('content')}
        >
          <Compass size={15} />
          <span>Performances &amp; Categories</span>
        </Button>
        <Button
          variant={tab === 'guides' ? 'primary' : 'outline'}
          size="sm"
          onClick={() => setTab('guides')}
        >
          <BookOpen size={15} />
          <span>Learning Materials</span>
        </Button>
        <Button
          variant={tab === 'feedback' ? 'primary' : 'outline'}
          size="sm"
          onClick={() => setTab('feedback')}
        >
          <MessageSquareHeart size={15} />
          <span>Feedback ({counts.feedbackCount})</span>
        </Button>
      </div>

      {loading ? (
        <LoadingSpinner label="Loading admin console..." />
      ) : tab === 'analytics' ? (
        <div className="form-grid">
          <Card>
            <div style={{ padding: 22 }} className="stack-md">
              <h2 style={{ fontSize: '1.35rem' }}>Folk Forms by Category</h2>
              <div style={{ height: 260 }}>
                <Bar
                  data={categoryChartData}
                  options={{
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: { legend: { display: false } },
                    scales: { y: { beginAtZero: true, ticks: { precision: 0 } } },
                  }}
                />
              </div>
            </div>
          </Card>

          <Card>
            <div style={{ padding: 22 }} className="stack-md">
              <h2 style={{ fontSize: '1.35rem' }}>Performance Plans by Status</h2>
              <div style={{ height: 260 }}>
                <Doughnut
                  data={planChartData}
                  options={{
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: { legend: { position: 'bottom' } },
                  }}
                />
              </div>
            </div>
          </Card>
        </div>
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
      ) : tab === 'content' ? (
        <Card>
          <div style={{ padding: 20 }} className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Title</th>
                  <th>Category</th>
                  <th>Region / State</th>
                  <th>Difficulty</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {folkForms.map((f) => (
                  <tr key={f._id}>
                    <td><strong>{f.title}</strong></td>
                    <td>{f.category}</td>
                    <td>{f.state || f.region}</td>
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
      ) : tab === 'guides' ? (
        <div className="stack-md">
          <Card>
            <div style={{ padding: 20 }} className="stack-md">
              <h2 style={{ fontSize: '1.3rem' }}>Publish New Learning Guide</h2>
              <form className="form-grid" onSubmit={handleCreateGuide}>
                <input
                  className="form-input"
                  required
                  placeholder="Guide title"
                  value={newGuide.title}
                  onChange={(e) => setNewGuide((p) => ({ ...p, title: e.target.value }))}
                />
                <select
                  className="form-select"
                  value={newGuide.category}
                  onChange={(e) => setNewGuide((p) => ({ ...p, category: e.target.value }))}
                >
                  <option value="Stagecraft">Stagecraft</option>
                  <option value="Costume & Props">Costume &amp; Props</option>
                  <option value="Rhythm & Cueing">Rhythm &amp; Cueing</option>
                  <option value="Warm-up & Safety">Warm-up &amp; Safety</option>
                  <option value="Glossary">Glossary</option>
                  <option value="Cultural Heritage">Cultural Heritage</option>
                </select>
                <input
                  className="form-input form-field--full"
                  required
                  placeholder="Short summary"
                  value={newGuide.summary}
                  onChange={(e) => setNewGuide((p) => ({ ...p, summary: e.target.value }))}
                />
                <textarea
                  className="form-textarea form-field--full"
                  rows={3}
                  required
                  placeholder="Detailed cultural or stagecraft guide content..."
                  value={newGuide.content}
                  onChange={(e) => setNewGuide((p) => ({ ...p, content: e.target.value }))}
                />
                <div className="form-field--full">
                  <Button type="submit" variant="primary">
                    <Plus size={16} /> Publish Guide
                  </Button>
                </div>
              </form>
            </div>
          </Card>

          <Card>
            <div style={{ padding: 20 }} className="admin-table-wrap">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Title</th>
                    <th>Category</th>
                    <th>Author</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {guides.map((g) => (
                    <tr key={g._id}>
                      <td><strong>{g.title}</strong></td>
                      <td>{g.category}</td>
                      <td>{g.author || 'Stageva Editorial'}</td>
                      <td>
                        <Button variant="danger" size="sm" onClick={() => handleDeleteGuide(g)}>
                          <Trash2 size={14} />
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        </div>
      ) : (
        <Card>
          <div style={{ padding: 20 }} className="stack-md">
            {feedbackItems.length === 0 ? (
              <p style={{ color: 'var(--text-muted)' }}>No user feedback submitted yet.</p>
            ) : (
              feedbackItems.map((fb) => (
                <div
                  key={fb._id}
                  style={{
                    padding: 16,
                    borderRadius: 10,
                    border: '1px solid var(--border-light)',
                    background: 'var(--bg-page)',
                    display: 'grid',
                    gap: 8,
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8 }}>
                    <div>
                      <strong>{fb.name}</strong> ({fb.email}) · <Badge variant="outline">{fb.category}</Badge>
                    </div>
                    <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                      <Badge
                        variant={
                          fb.status === 'Resolved'
                            ? 'success'
                            : fb.status === 'Reviewed'
                              ? 'warning'
                              : 'info'
                        }
                      >
                        {fb.status}
                      </Badge>
                      <Button size="sm" variant="outline" onClick={() => handleFeedbackStatus(fb, 'Reviewed')}>
                        Mark Reviewed
                      </Button>
                      <Button size="sm" variant="secondary" onClick={() => handleFeedbackStatus(fb, 'Resolved')}>
                        Resolve
                      </Button>
                    </div>
                  </div>
                  <p style={{ fontSize: '0.92rem' }}>{fb.message}</p>
                </div>
              ))
            )}
          </div>
        </Card>
      )}
    </div>
  );
}
