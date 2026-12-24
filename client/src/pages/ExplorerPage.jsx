import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus } from 'lucide-react';
import { stagevaApi } from '../api/client';
import LoadingSpinner from '../components/common/LoadingSpinner';
import EmptyState from '../components/common/EmptyState';
import FolkFormCard from '../components/folk/FolkFormCard';
import FolkFormFilterBar from '../components/folk/FolkFormFilterBar';
import AddFolkFormModal from '../components/folk/AddFolkFormModal';
import CreatePlanModal from '../components/planner/CreatePlanModal';

const defaultFilters = {
  search: '',
  region: 'All',
  category: 'All',
  difficulty: 'All',
};

export default function ExplorerPage() {
  const navigate = useNavigate();
  const [filters, setFilters] = useState(defaultFilters);
  const [forms, setForms] = useState([]);
  const [filterOptions, setFilterOptions] = useState({
    regions: [],
    categories: [],
    difficulties: ['Beginner', 'Intermediate', 'Advanced'],
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [planTargetForm, setPlanTargetForm] = useState(null);

  const loadForms = useCallback(async (activeFilters) => {
    setLoading(true);
    setError('');
    try {
      const res = await stagevaApi.getFolkForms(activeFilters);
      setForms(res.data || []);
      if (res.filters) {
        setFilterOptions(res.filters);
      }
    } catch (err) {
      setError(err.message || 'Unable to load folk forms.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      loadForms(filters);
    }, 180);
    return () => clearTimeout(timer);
  }, [filters, loadForms]);

  function handleFilterChange(key, value) {
    setFilters((prev) => ({ ...prev, [key]: value }));
  }

  async function handleCreateForm(payload) {
    await stagevaApi.createFolkForm(payload);
    await loadForms(filters);
  }

  async function handleCreatePlan(payload) {
    const res = await stagevaApi.createPlan(payload);
    navigate(`/planner/${res.data._id}`);
  }

  return (
    <div className="container stack-lg">
      <div className="section-header" style={{ marginBottom: 0 }}>
        <div>
          <span className="section-kicker">Cultural Archive</span>
          <h1 className="section-title">Folk Performance Explorer</h1>
          <p className="section-subtitle">
            Browse regional traditions by category, difficulty, instruments, and stage layout—or
            contribute a tradition from your community.
          </p>
        </div>

        <button
          type="button"
          className="btn btn-primary"
          onClick={() => setAddModalOpen(true)}
        >
          <Plus size={17} />
          <span>Add Folk Form</span>
        </button>
      </div>

      <FolkFormFilterBar
        filters={filters}
        options={filterOptions}
        onChange={handleFilterChange}
        onReset={() => setFilters(defaultFilters)}
      />

      {error ? <div className="alert-error">{error}</div> : null}

      {loading ? (
        <LoadingSpinner label="Searching folk performance archive..." />
      ) : forms.length === 0 ? (
        <EmptyState
          title="No matching folk forms found"
          description="Try clearing your search terms or resetting the region and difficulty filters."
          action={
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => setFilters(defaultFilters)}
            >
              Reset All Filters
            </button>
          }
        />
      ) : (
        <div className="grid-3">
          {forms.map((form) => (
            <FolkFormCard
              key={form._id}
              form={form}
              onStartPlan={(selected) => setPlanTargetForm(selected)}
            />
          ))}
        </div>
      )}

      <AddFolkFormModal
        isOpen={addModalOpen}
        onClose={() => setAddModalOpen(false)}
        onSubmit={handleCreateForm}
      />

      <CreatePlanModal
        isOpen={Boolean(planTargetForm)}
        onClose={() => setPlanTargetForm(null)}
        onSubmit={handleCreatePlan}
        folkForms={forms}
        preselectedForm={planTargetForm}
      />
    </div>
  );
}
