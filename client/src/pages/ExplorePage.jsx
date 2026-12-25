import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Compass } from 'lucide-react';
import { folkFormService } from '../services/folkFormService';
import { useAsync } from '../hooks/useAsync';
import { useDebounce } from '../hooks/useDebounce';
import { Button } from '../components/common/Button';
import { SearchFilterBar } from '../components/common/SearchFilterBar';
import { FolkFormCard } from '../components/folk/FolkFormCard';
import { ContributeFolkModal } from '../components/folk/ContributeFolkModal';
import { LoadingSpinner } from '../components/common/LoadingSpinner';
import { EmptyState } from '../components/common/EmptyState';

const REGION_OPTIONS = [
  'All',
  'South India',
  'North India',
  'East India',
  'West India',
  'Northeast India',
  'South Asia',
];
const CATEGORY_OPTIONS = [
  'All',
  'Folk Dance',
  'Folk Music',
  'Folk Theatre',
  'Ritual & Narrative',
  'Percussion Ensemble',
];
const DIFFICULTY_OPTIONS = ['All', 'Beginner', 'Intermediate', 'Advanced'];

export function ExplorePage({ showToast }) {
  const [search, setSearch] = useState('');
  const [region, setRegion] = useState('All');
  const [category, setCategory] = useState('All');
  const [difficulty, setDifficulty] = useState('All');
  const [modalOpen, setModalOpen] = useState(false);

  const debouncedSearch = useDebounce(search, 250);

  const {
    data: forms,
    loading,
    error,
    refetch,
  } = useAsync(
    () =>
      folkFormService.list({
        search: debouncedSearch,
        region,
        category,
        difficulty,
      }),
    [debouncedSearch, region, category, difficulty]
  );

  const handleCreate = async (payload) => {
    await folkFormService.create(payload);
    showToast('Folk performance tradition added to Stageva.');
    await refetch();
  };

  return (
    <div className="container page-section">
      <div className="page-header">
        <div>
          <span className="page-eyebrow">
            <Compass size={14} /> Cultural Encyclopedia
          </span>
          <h1 className="page-title">Explore Folk Performance Forms</h1>
          <p className="page-subtitle">
            Browse consolidated history, instruments, costumes, stage formations, and rehearsal tips
            across folk traditions.
          </p>
        </div>

        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <Link to="/categories">
            <Button variant="outline">Category Explorer</Button>
          </Link>
          <Button onClick={() => setModalOpen(true)}>
            <Plus size={17} />
            <span>Add Folk Tradition</span>
          </Button>
        </div>
      </div>

      <SearchFilterBar
        searchValue={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search by folk form, place, or instrument (e.g. Dhol, Rajasthan)..."
        filters={[
          { label: 'Regions', value: region, onChange: setRegion, options: REGION_OPTIONS },
          { label: 'Categories', value: category, onChange: setCategory, options: CATEGORY_OPTIONS },
          {
            label: 'Levels',
            value: difficulty,
            onChange: setDifficulty,
            options: DIFFICULTY_OPTIONS,
          },
        ]}
      />

      {error && <div className="error-banner">{error}</div>}

      {loading ? (
        <LoadingSpinner label="Loading folk performance library..." />
      ) : !forms || forms.length === 0 ? (
        <EmptyState
          icon={Compass}
          title="No matching folk forms found"
          description="Try clearing your search or region filter, or contribute a new folk tradition to the library."
          action={
            <Button
              variant="outline"
              onClick={() => {
                setSearch('');
                setRegion('All');
                setCategory('All');
                setDifficulty('All');
              }}
            >
              Reset Filters
            </Button>
          }
        />
      ) : (
        <div className="grid-cards">
          {forms.map((form) => (
            <FolkFormCard key={form._id} form={form} />
          ))}
        </div>
      )}

      <ContributeFolkModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        onSubmit={handleCreate}
      />
    </div>
  );
}
