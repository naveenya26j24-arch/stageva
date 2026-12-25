import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Plus, Compass, ChevronLeft, ChevronRight } from 'lucide-react';
import { folkFormService } from '../services/folkFormService';
import { useAsync } from '../hooks/useAsync';
import { useDebounce } from '../hooks/useDebounce';
import { Button } from '../components/common/Button';
import { SearchFilterBar } from '../components/common/SearchFilterBar';
import { FolkFormCard } from '../components/folk/FolkFormCard';
import { ContributeFolkModal } from '../components/folk/ContributeFolkModal';
import { LoadingSpinner } from '../components/common/LoadingSpinner';
import { EmptyState } from '../components/common/EmptyState';

export function ExplorePage({ showToast }) {
  const [searchParams] = useSearchParams();
  const [search, setSearch] = useState('');
  const [region, setRegion] = useState(searchParams.get('region') || 'All');
  const [stateFilter, setStateFilter] = useState(searchParams.get('state') || 'All');
  const [category, setCategory] = useState(searchParams.get('category') || 'All');
  const [difficulty, setDifficulty] = useState('All');
  const [page, setPage] = useState(1);
  const [suggestions, setSuggestions] = useState([]);
  const [modalOpen, setModalOpen] = useState(false);

  const debouncedSearch = useDebounce(search, 220);

  useEffect(() => {
    setPage(1);
  }, [debouncedSearch, region, stateFilter, category, difficulty]);

  useEffect(() => {
    let active = true;
    const trimmed = debouncedSearch.trim();
    if (!trimmed) {
      setSuggestions([]);
      return undefined;
    }
    folkFormService
      .getSuggestions(trimmed)
      .then((list) => {
        if (active) setSuggestions(list || []);
      })
      .catch(() => {
        if (active) setSuggestions([]);
      });
    return () => {
      active = false;
    };
  }, [debouncedSearch]);

  const {
    data: response,
    loading,
    error,
    refetch,
  } = useAsync(
    () =>
      folkFormService.listPaged({
        search: debouncedSearch,
        region,
        state: stateFilter,
        category,
        difficulty,
        page,
        limit: 6,
      }),
    [debouncedSearch, region, stateFilter, category, difficulty, page]
  );

  const forms = response?.data || [];
  const total = response?.total ?? forms.length;
  const totalPages = response?.totalPages ?? 1;
  const dynamicFilters = response?.filters || {};

  const regionOptions = [
    'All',
    ...(dynamicFilters.regions || [
      'South India',
      'North India',
      'East India',
      'West India',
      'Northeast India',
    ]),
  ];
  const stateOptions = [
    'All',
    ...(dynamicFilters.states || ['Tamil Nadu', 'Kerala', 'Gujarat', 'Punjab']),
  ];
  const categoryOptions = [
    'All',
    ...(dynamicFilters.categories || [
      'Folk Dance',
      'Folk Music',
      'Folk Theatre',
      'Ritual & Narrative',
      'Percussion Ensemble',
    ]),
  ];
  const difficultyOptions = ['All', 'Beginner', 'Intermediate', 'Advanced'];

  function resetFilters() {
    setSearch('');
    setRegion('All');
    setStateFilter('All');
    setCategory('All');
    setDifficulty('All');
    setPage(1);
    setSuggestions([]);
  }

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
            Search by performance name, Indian state, region, or category—complete with live
            suggestions and paginated browsing.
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
        searchPlaceholder="Search by name, state (Tamil Nadu, Kerala), or instrument..."
        suggestions={suggestions}
        onSelectSuggestion={(item) => setSearch(item.label)}
        onReset={resetFilters}
        filters={[
          { label: 'Regions', value: region, onChange: setRegion, options: regionOptions },
          { label: 'States', value: stateFilter, onChange: setStateFilter, options: stateOptions },
          { label: 'Categories', value: category, onChange: setCategory, options: categoryOptions },
          { label: 'Levels', value: difficulty, onChange: setDifficulty, options: difficultyOptions },
        ]}
      />

      {error && <div className="error-banner">{error}</div>}

      {loading ? (
        <LoadingSpinner label="Searching folk performance library..." />
      ) : forms.length === 0 ? (
        <EmptyState
          icon={Compass}
          title="No matching folk forms found"
          description="Try clearing your search or resetting state, region, and category filters."
          action={
            <Button variant="outline" onClick={resetFilters}>
              Reset Filters
            </Button>
          }
        />
      ) : (
        <>
          <p style={{ marginBottom: 14, color: 'var(--text-muted)', fontSize: '0.88rem' }}>
            Showing {forms.length} of {total} folk performance(s) — Page {page} of {totalPages}
          </p>

          <div className="grid-cards">
            {forms.map((form) => (
              <FolkFormCard key={form._id} form={form} />
            ))}
          </div>

          {totalPages > 1 ? (
            <div className="pagination-bar">
              <Button
                variant="outline"
                size="sm"
                disabled={page <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
              >
                <ChevronLeft size={16} />
                <span>Previous</span>
              </Button>
              <span style={{ fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
                Page {page} of {totalPages}
              </span>
              <Button
                variant="outline"
                size="sm"
                disabled={page >= totalPages}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              >
                <span>Next</span>
                <ChevronRight size={16} />
              </Button>
            </div>
          ) : null}
        </>
      )}

      <ContributeFolkModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        onSubmit={handleCreate}
      />
    </div>
  );
}
