import { useState } from 'react';
import { Link } from 'react-router-dom';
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
  Award,
  CheckCircle2,
  Clock,
  Flag,
  ListChecks,
  Plus,
  Trash2,
  TrendingUp,
} from 'lucide-react';
import { milestoneService } from '../services/milestoneService';
import { planService } from '../services/planService';
import { useAsync } from '../hooks/useAsync';
import { StatCard } from '../components/common/StatCard';
import { Card } from '../components/common/Card';
import { Badge } from '../components/common/Badge';
import { Button } from '../components/common/Button';
import { LoadingSpinner } from '../components/common/LoadingSpinner';
import './ProgressDashboardPage.css';

ChartJS.register(ArcElement, Tooltip, Legend, CategoryScale, LinearScale, BarElement);

export function ProgressDashboardPage({ showToast }) {
  const { data: dashboard, loading, error, refetch } = useAsync(
    () => milestoneService.getDashboard(),
    []
  );
  const { data: plans } = useAsync(() => planService.list(), []);

  const [title, setTitle] = useState('');
  const [targetDate, setTargetDate] = useState('');
  const [description, setDescription] = useState('');
  const [linkedPlan, setLinkedPlan] = useState('');
  const [saving, setSaving] = useState(false);

  async function handleCreateMilestone(e) {
    e.preventDefault();
    if (!title.trim() || !targetDate) return;
    setSaving(true);
    try {
      await milestoneService.create({
        title: title.trim(),
        description: description.trim(),
        targetDate,
        linkedPlan: linkedPlan || null,
        status: 'Planned',
        progressPercent: 0,
      });
      setTitle('');
      setDescription('');
      setTargetDate('');
      setLinkedPlan('');
      if (showToast) showToast('Milestone added!', 'success');
      await refetch();
    } catch (err) {
      if (showToast) showToast(err.message || 'Could not create milestone.', 'error');
    } finally {
      setSaving(false);
    }
  }

  async function handleCycleStatus(ms) {
    const nextStatus =
      ms.status === 'Planned'
        ? 'In Progress'
        : ms.status === 'In Progress'
          ? 'Achieved'
          : 'Planned';
    const nextProgress = nextStatus === 'Achieved' ? 100 : nextStatus === 'In Progress' ? 50 : 0;
    try {
      await milestoneService.update(ms._id, {
        status: nextStatus,
        progressPercent: nextProgress,
      });
      if (showToast) showToast(`Milestone marked as ${nextStatus}.`, 'success');
      await refetch();
    } catch (err) {
      if (showToast) showToast(err.message || 'Unable to update milestone.', 'error');
    }
  }

  async function handleDeleteMilestone(ms) {
    if (!window.confirm(`Delete milestone "${ms.title}"?`)) return;
    await milestoneService.remove(ms._id);
    if (showToast) showToast('Milestone removed.', 'success');
    await refetch();
  }

  const summary = dashboard?.summary || {
    totalPlans: 0,
    totalTasks: 0,
    completedTasks: 0,
    inProgressTasks: 0,
    pendingTasks: 0,
    totalMilestones: 0,
    achievedMilestones: 0,
    overallProgressPercent: 0,
  };

  const doughnutData = {
    labels: ['Completed', 'In Progress', 'Pending'],
    datasets: [
      {
        data: [summary.completedTasks, summary.inProgressTasks, summary.pendingTasks],
        backgroundColor: ['#226b48', '#d18a22', '#b8432b'],
        borderWidth: 0,
      },
    ],
  };

  const categoryRows = dashboard?.categoryBreakdown || [];
  const barData = {
    labels: categoryRows.map((c) => c.category),
    datasets: [
      {
        label: 'Completed Tasks',
        data: categoryRows.map((c) => c.completed),
        backgroundColor: '#226b48',
        borderRadius: 6,
      },
      {
        label: 'Pending Tasks',
        data: categoryRows.map((c) => c.pending),
        backgroundColor: '#d18a22',
        borderRadius: 6,
      },
    ],
  };

  return (
    <div className="container page-section stack-lg">
      <div className="page-header" style={{ marginBottom: 0 }}>
        <div>
          <span className="page-eyebrow">
            <TrendingUp size={14} /> Readiness Analytics
          </span>
          <h1 className="page-title">Milestones &amp; Progress Dashboard</h1>
          <p className="page-subtitle">
            Track completed and pending tasks, upcoming deadlines, rehearsal milestones, and
            live readiness percentages.
          </p>
        </div>

        <div style={{ display: 'flex', gap: 10 }}>
          <Link to="/planner">
            <Button variant="outline">Performance Planner</Button>
          </Link>
          <Link to="/calendar">
            <Button variant="secondary">Calendar</Button>
          </Link>
        </div>
      </div>

      {error ? <div className="error-banner">{error}</div> : null}

      {loading ? (
        <LoadingSpinner label="Calculating readiness analytics..." />
      ) : (
        <>
          <div className="grid-stats">
            <StatCard
              label="Overall Progress"
              value={`${summary.overallProgressPercent}%`}
              hint={`${summary.completedTasks}/${summary.totalTasks} tasks complete`}
              icon={TrendingUp}
            />
            <StatCard
              label="Completed Tasks"
              value={summary.completedTasks}
              hint="Verified ready"
              icon={CheckCircle2}
            />
            <StatCard
              label="Pending Tasks"
              value={summary.pendingTasks + summary.inProgressTasks}
              hint={`${summary.inProgressTasks} in progress`}
              icon={ListChecks}
            />
            <StatCard
              label="Milestones"
              value={`${summary.achievedMilestones}/${summary.totalMilestones}`}
              hint="Achieved targets"
              icon={Flag}
            />
          </div>

          <div className="progress-charts-grid">
            <Card className="progress-chart-card">
              <h2 style={{ fontSize: '1.35rem' }}>Task Completion Breakdown</h2>
              <div className="progress-chart-box">
                <Doughnut
                  data={doughnutData}
                  options={{
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: { legend: { position: 'bottom' } },
                  }}
                />
              </div>
            </Card>

            <Card className="progress-chart-card">
              <h2 style={{ fontSize: '1.35rem' }}>Progress by Production Category</h2>
              <div className="progress-chart-box">
                <Bar
                  data={barData}
                  options={{
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: { legend: { position: 'bottom' } },
                    scales: { y: { beginAtZero: true, ticks: { precision: 0 } } },
                  }}
                />
              </div>
            </Card>
          </div>

          <div className="progress-bottom-grid">
            <Card>
              <div style={{ padding: 22 }} className="stack-md">
                <h2 style={{ fontSize: '1.45rem', display: 'flex', alignItems: 'center', gap: 8 }}>
                  <Award size={19} color="var(--brand-primary)" />
                  <span>Production Milestones</span>
                </h2>

                <form className="form-grid" onSubmit={handleCreateMilestone}>
                  <input
                    className="form-input"
                    required
                    placeholder="Milestone title (e.g. Lock Karagattam stage blocking)"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                  />
                  <input
                    type="date"
                    className="form-input"
                    required
                    value={targetDate}
                    onChange={(e) => setTargetDate(e.target.value)}
                  />
                  <input
                    className="form-input"
                    placeholder="Notes (optional)"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                  />
                  <div style={{ display: 'flex', gap: 8 }}>
                    <select
                      className="form-select"
                      value={linkedPlan}
                      onChange={(e) => setLinkedPlan(e.target.value)}
                    >
                      <option value="">All / General</option>
                      {(plans || []).map((p) => (
                        <option key={p._id} value={p._id}>{p.title}</option>
                      ))}
                    </select>
                    <Button type="submit" disabled={saving}>
                      <Plus size={16} />
                      <span>Add</span>
                    </Button>
                  </div>
                </form>

                {(dashboard?.milestones || []).length === 0 ? (
                  <p style={{ color: 'var(--text-muted)' }}>
                    No milestones yet. Create your first ensemble milestone above.
                  </p>
                ) : (
                  <div className="stack-sm">
                    {dashboard.milestones.map((ms) => (
                      <div key={ms._id} className="milestone-item">
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                          <div>
                            <strong>{ms.title}</strong>
                            <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                              Target: {ms.targetDate}
                              {ms.linkedPlan?.title ? ` · ${ms.linkedPlan.title}` : ''}
                            </div>
                          </div>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                            <Badge
                              tone={
                                ms.status === 'Achieved'
                                  ? 'success'
                                  : ms.status === 'In Progress'
                                    ? 'accent'
                                    : 'neutral'
                              }
                            >
                              {ms.status}
                            </Badge>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => handleCycleStatus(ms)}
                            >
                              Advance Status
                            </Button>
                            <Button
                              size="sm"
                              variant="danger"
                              onClick={() => handleDeleteMilestone(ms)}
                              aria-label={`Delete ${ms.title}`}
                            >
                              <Trash2 size={14} />
                            </Button>
                          </div>
                        </div>
                        {ms.description ? (
                          <p style={{ fontSize: '0.86rem', color: 'var(--text-secondary)' }}>
                            {ms.description}
                          </p>
                        ) : null}
                        <div className="milestone-bar-track">
                          <div
                            className="milestone-bar-fill"
                            style={{ width: `${ms.progressPercent ?? 0}%` }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </Card>

            <Card>
              <div style={{ padding: 22 }} className="stack-md">
                <h2 style={{ fontSize: '1.35rem', display: 'flex', alignItems: 'center', gap: 8 }}>
                  <Clock size={18} color="var(--brand-primary)" />
                  <span>Upcoming Deadlines</span>
                </h2>

                {(dashboard?.upcomingDeadlines || []).length === 0 ? (
                  <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
                    No upcoming deadlines found. Add due dates to tasks or target dates to plans.
                  </p>
                ) : (
                  <div className="stack-sm">
                    {dashboard.upcomingDeadlines.map((item) => (
                      <div
                        key={item.id}
                        style={{
                          padding: '10px 12px',
                          borderRadius: 8,
                          background: 'var(--bg-page)',
                          border: '1px solid var(--border-light)',
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          gap: 10,
                        }}
                      >
                        <div>
                          <strong style={{ fontSize: '0.9rem' }}>{item.title}</strong>
                          <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                            {item.date} · {item.type}
                          </div>
                        </div>
                        <Badge tone="secondary">{item.status}</Badge>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </Card>
          </div>
        </>
      )}
    </div>
  );
}
