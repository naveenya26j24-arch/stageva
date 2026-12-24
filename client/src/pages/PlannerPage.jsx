import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus } from 'lucide-react';
import { stagevaApi } from '../api/client';
import LoadingSpinner from '../components/common/LoadingSpinner';
import EmptyState from '../components/common/EmptyState';
import Button from '../components/common/Button';
import FolkIcon from '../components/common/FolkIcon';
import PlanCard from '../components/planner/PlanCard';
import CreatePlanModal from '../components/planner/CreatePlanModal';

const statusTabs = ['All', 'Draft', 'Rehearsing', 'Stage-Ready', 'Completed'];

export default function PlannerPage() {
  const navigate = useNavigate();
  const [plans, setPlans] = useState([]);
  const [folkForms, setFolkForms] = useState([]);
  const [statusFilter, setStatusFilter] = useState('All');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [createOpen, setCreateOpen] = useState(false);

  const loadPlannerData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [plansRes, formsRes] = await Promise.all([
        stagevaApi.getPlans({ status: statusFilter, search }),
        stagevaApi.getFolkForms(),
      ]);
      setPlans(plansRes.data || []);
      setFolkForms(formsRes.data || []);
    } catch (err) {
      setError(err.message || 'Unable to load performance plans.');
    } finally {
      setLoading(false);
    }
  }, [statusFilter, search]);

  useEffect(() => {
    const timer = setTimeout(() => {
      loadPlannerData();
    }, 150);
    return () => clearTimeout(timer);
  }, [loadPlannerData]);

  async function handleCreatePlan(payload) {
    const res = await stagevaApi.createPlan(payload);
    setCreateOpen(false);
    navigate(`/planner/${res.data._id}`);
  }

  async function handleDeletePlan(plan) {
    if (!window.confirm(`Delete "${plan.title}"?`)) return;
    await stagevaApi.deletePlan(plan._id);
    setPlans((prev) => prev.filter((item) => item._id !== plan._id));
  }

  return (
    <div className="container stack-lg anim-enter">
      <div className="section-header" style={{ marginBottom: 0 }}>
        <div>
          <span className="section-kicker">
            <FolkIcon name="stage" size={14} />
            Ensemble Workspace
          </span>
          <h1 className="section-title">Performance Planner</h1>
          <p className="section-subtitle">
            Organize upcoming folk showcases with auto-generated checklists, rehearsal logs,
            costume notes, and stage cues.
          </p>
        </div>

        <Button variant="filled" onClick={() => setCreateOpen(true)}>
          <Plus size={17} />
          <span>New Performance Plan</span>
        </Button>
      </div>

      <div className="surface-warm row-wrap" style={{ justifyContent: 'space-between' }}>
        <div className="row-wrap" role="tablist" aria-label="Filter plans by status">
          {statusTabs.map((tab) => (
            <Button
              key={tab}
              size="sm"
              variant={statusFilter === tab ? 'tonal' : 'outlined'}
              onClick={() => setStatusFilter(tab)}
            >
              {tab}
            </Button>
          ))}
        </div>

        <input
          className="input"
          style={{ maxWidth: '280px' }}
          type="search"
          placeholder="Search plans, venue, troupe..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {error ? <div className="alert-error">{error}</div> : null}

      {loading ? (
        <LoadingSpinner label="Loading performance plans..." />
      ) : plans.length === 0 ? (
        <EmptyState
          title="No performance plans match this view"
          description="Create a new performance plan linked to any folk tradition to auto-generate your preparation checklist."
          action={
            <Button variant="filled" onClick={() => setCreateOpen(true)}>
              <Plus size={16} />
              <span>Create First Plan</span>
            </Button>
          }
        />
      ) : (
        <div className="grid-3 anim-stagger">
          {plans.map((plan) => (
            <PlanCard key={plan._id} plan={plan} onDelete={handleDeletePlan} />
          ))}
        </div>
      )}

      <CreatePlanModal
        isOpen={createOpen}
        onClose={() => setCreateOpen(false)}
        onSubmit={handleCreatePlan}
        folkForms={folkForms}
      />
    </div>
  );
}
