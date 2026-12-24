import { useCallback, useEffect, useState } from 'react';
import { Plus } from 'lucide-react';
import { stagevaApi } from '../api/client';
import LoadingSpinner from '../components/common/LoadingSpinner';
import EmptyState from '../components/common/EmptyState';
import Button from '../components/common/Button';
import FolkIcon from '../components/common/FolkIcon';
import StageGuideCard from '../components/resources/StageGuideCard';
import AddGuideModal from '../components/resources/AddGuideModal';

const categories = [
  'All',
  'Stagecraft',
  'Costume & Props',
  'Rhythm & Acoustics',
  'Warm-Up & Injury Care',
  'Glossary',
];

export default function ResourcesPage() {
  const [guides, setGuides] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [modalOpen, setModalOpen] = useState(false);

  const loadGuides = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await stagevaApi.getResources({ category: selectedCategory, search });
      setGuides(res.data || []);
    } catch (err) {
      setError(err.message || 'Unable to load stage guides.');
    } finally {
      setLoading(false);
    }
  }, [selectedCategory, search]);

  useEffect(() => {
    const timer = setTimeout(() => {
      loadGuides();
    }, 150);
    return () => clearTimeout(timer);
  }, [loadGuides]);

  async function handleCreateGuide(payload) {
    await stagevaApi.createResource(payload);
    await loadGuides();
  }

  return (
    <div className="container stack-lg anim-enter">
      <div className="section-header" style={{ marginBottom: 0 }}>
        <div>
          <span className="section-kicker">
            <FolkIcon name="lotus" size={14} />
            Practical Field Manual
          </span>
          <h1 className="section-title">Stagecraft &amp; Learning Guides</h1>
          <p className="section-subtitle">
            Actionable guidance on acoustic miking, costume maintenance, warm-up routines, and
            traditional stage terminology.
          </p>
        </div>

        <Button variant="filled" onClick={() => setModalOpen(true)}>
          <Plus size={17} />
          <span>Add Guide</span>
        </Button>
      </div>

      <div className="surface-warm row-wrap" style={{ justifyContent: 'space-between' }}>
        <div className="row-wrap" role="tablist" aria-label="Filter guides by category">
          {categories.map((cat) => (
            <Button
              key={cat}
              size="sm"
              variant={selectedCategory === cat ? 'tonal' : 'outlined'}
              onClick={() => setSelectedCategory(cat)}
            >
              {cat}
            </Button>
          ))}
        </div>

        <input
          className="input"
          style={{ maxWidth: '260px' }}
          type="search"
          placeholder="Search stage guides..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {error ? <div className="alert-error">{error}</div> : null}

      {loading ? (
        <LoadingSpinner label="Loading stagecraft guides..." />
      ) : guides.length === 0 ? (
        <EmptyState
          title="No guides match this filter"
          description="Try selecting All categories or clearing the search input."
          action={
            <Button
              variant="outlined"
              onClick={() => {
                setSelectedCategory('All');
                setSearch('');
              }}
            >
              Reset Filters
            </Button>
          }
        />
      ) : (
        <div className="grid-2 anim-stagger">
          {guides.map((guide) => (
            <StageGuideCard key={guide._id} guide={guide} />
          ))}
        </div>
      )}

      <AddGuideModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        onSubmit={handleCreateGuide}
      />
    </div>
  );
}
