import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { CalendarCheck2, Plus, Calendar, TrendingUp } from 'lucide-react';
import { planService } from '../services/planService';
import { folkFormService } from '../services/folkFormService';
import { useAsync } from '../hooks/useAsync';
import { useDebounce } from '../hooks/useDebounce';
import { Button } from '../components/common/Button';
import { SearchFilterBar } from '../components/common/SearchFilterBar';
import { PlanCard } from '../components/planner/PlanCard';
import { PlanFormModal } from '../components/planner/PlanFormModal';
import { LoadingSpinner } from '../components/common/LoadingSpinner';
import { EmptyState } from '../components/common/EmptyState';

const STATUS_OPTIONS = ['All', 'Draft', 'Rehearsing', 'Stage-Ready', 'Completed'];

export function PlannerPage({ showToast }) {
  const navigate = useNavigate();
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('All');
  const [modalOpen, setModalOpen] = useState(false);

  const debouncedSearch = useDebounce(search, 250);

  const {
    data: plans,
    loading,
    error,
    refetch,
  } = useAsync(
    () => planService.list({ search: debouncedSearch, status }),
    [debouncedSearch, status]
  );

  const { data: folkForms } = useAsync(() => folkFormService.list(), []);

  const handleCreate = async (payload) => {
    const created = await planService.create(payload);
    showToast(`Created plan "${created.title}".`);
    navigate(`/planner/${created._id}`);
  };

  const handleDelete = async (plan) => {
    if (!window.confirm(`Delete performance plan "${plan.title}"?`)) return;
    try {
      await planService.remove(plan._id);
      showToast(`Deleted "${plan.title}".`);
      await refetch();
    } catch (err) {
      showToast(err.message || 'Could not delete plan', 'error');
    }
  };

  return (
    <div className="container page-section">
      <div className="page-header">
        <div>
          <span className="page-eyebrow">
            <CalendarCheck2 size={14} /> Rehearsal &amp; Stage Organizer
          </span>
          <h1 className="page-title">Performance Planner</h1>
          <p className="page-subtitle">
            Turn any folk tradition into an actionable rehearsal schedule, costume checklist, and
            stage cue sheet.
          </p>
        </div>

        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <Link to="/calendar">
            <Button variant="outline">
              <Calendar size={16} />
              <span>Calendar</span>
            </Button>
          </Link>
          <Link to="/progress">
            <Button variant="outline">
              <TrendingUp size={16} />
              <span>Progress Dashboard</span>
            </Button>
          </Link>
          <Button onClick={() => setModalOpen(true)}>
            <Plus size={17} />
            <span>New Performance Plan</span>
          </Button>
        </div>
      </div>

      <SearchFilterBar
        searchValue={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search plans by title, folk form, or venue..."
        filters={[
          { label: 'Statuses', value: status, onChange: setStatus, options: STATUS_OPTIONS },
        ]}
      />

      {error && <div className="error-banner">{error}</div>}

      {loading ? (
        <LoadingSpinner label="Loading your performance plans..." />
      ) : !plans || plans.length === 0 ? (
        <EmptyState
          icon={CalendarCheck2}
          title="No performance plans yet"
          description="Create a plan to auto-generate a folk rehearsal checklist and schedule your team's stage readiness."
          action={
            <Button onClick={() => setModalOpen(true)}>
              <Plus size={16} /> Create First Plan
            </Button>
          }
        />
      ) : (
        <div className="grid-cards">
          {plans.map((plan) => (
            <PlanCard key={plan._id} plan={plan} onDelete={handleDelete} />
          ))}
        </div>
      )}

      <PlanFormModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        onSubmit={handleCreate}
        folkForms={folkForms || []}
      />
    </div>
  );
}
