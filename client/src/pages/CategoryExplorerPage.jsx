import { useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { Layers, MapPin, Compass, RotateCcw } from 'lucide-react';
import { folkFormService } from '../services/folkFormService';
import { useAsync } from '../hooks/useAsync';
import { Button } from '../components/common/Button';
import { Card } from '../components/common/Card';
import { FolkFormCard } from '../components/folk/FolkFormCard';
import { LoadingSpinner } from '../components/common/LoadingSpinner';
import { EmptyState } from '../components/common/EmptyState';
import './CategoryExplorerPage.css';

export function CategoryExplorerPage() {
  const [searchParams] = useSearchParams();
  const [category, setCategory] = useState(searchParams.get('category') || 'All');
  const [region, setRegion] = useState(searchParams.get('region') || 'All');
  const [stateFilter, setStateFilter] = useState(searchParams.get('state') || 'All');

  const { data: facets } = useAsync(() => folkFormService.getCategories(), []);
  const { data: forms, loading, error } = useAsync(
    () =>
      folkFormService.list({
        category,
        region,
        state: stateFilter,
      }),
    [category, region, stateFilter]
  );

  function resetAll() {
    setCategory('All');
    setRegion('All');
    setStateFilter('All');
  }

  return (
    <div className="container page-section stack-lg">
      <div className="page-header" style={{ marginBottom: 0 }}>
        <div>
          <span className="page-eyebrow">
            <Layers size={14} /> Regional &amp; Style Explorer
          </span>
          <h1 className="page-title">Category &amp; State Explorer</h1>
          <p className="page-subtitle">
            Explore Indian traditional dance, music, theatre, percussion, and festival-related
            performances by state, region, and category.
          </p>
        </div>

        <div style={{ display: 'flex', gap: 10 }}>
          <Button variant="outline" onClick={resetAll}>
            <RotateCcw size={15} />
            <span>Reset Selection</span>
          </Button>
          <Link to="/explore">
            <Button variant="secondary">
              <Compass size={16} />
              <span>Full Library</span>
            </Button>
          </Link>
        </div>
      </div>

      <Card>
        <div style={{ padding: 22 }} className="stack-lg">
          <div className="category-explorer-section">
            <h2 style={{ fontSize: '1.15rem' }}>Performance Categories</h2>
            <div className="category-chip-group">
              <button
                type="button"
                className={`category-chip ${category === 'All' ? 'category-chip--active' : ''}`}
                onClick={() => setCategory('All')}
              >
                All Categories
              </button>
              {(facets?.categories || []).map((c) => (
                <button
                  key={c.name}
                  type="button"
                  className={`category-chip ${category === c.name ? 'category-chip--active' : ''}`}
                  onClick={() => setCategory(c.name)}
                >
                  <span>{c.name}</span>
                  <span className="category-chip__count">{c.count}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="category-explorer-section">
            <h2 style={{ fontSize: '1.15rem' }}>Indian Regions</h2>
            <div className="category-chip-group">
              <button
                type="button"
                className={`category-chip ${region === 'All' ? 'category-chip--active' : ''}`}
                onClick={() => setRegion('All')}
              >
                All Regions
              </button>
              {(facets?.regions || []).map((r) => (
                <button
                  key={r.name}
                  type="button"
                  className={`category-chip ${region === r.name ? 'category-chip--active' : ''}`}
                  onClick={() => setRegion(r.name)}
                >
                  <span>{r.name}</span>
                  <span className="category-chip__count">{r.count}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="category-explorer-section">
            <h2 style={{ fontSize: '1.15rem' }}>
              <MapPin size={16} style={{ display: 'inline', marginRight: 6 }} />
              Indian States
            </h2>
            <div className="category-chip-group">
              <button
                type="button"
                className={`category-chip ${stateFilter === 'All' ? 'category-chip--active' : ''}`}
                onClick={() => setStateFilter('All')}
              >
                All States
              </button>
              {(facets?.states || []).map((s) => (
                <button
                  key={s.name}
                  type="button"
                  className={`category-chip ${stateFilter === s.name ? 'category-chip--active' : ''}`}
                  onClick={() => setStateFilter(s.name)}
                >
                  <span>{s.name}</span>
                  <span className="category-chip__count">{s.count}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </Card>

      {error ? <div className="error-banner">{error}</div> : null}

      {loading ? (
        <LoadingSpinner label="Filtering performances..." />
      ) : !forms || forms.length === 0 ? (
        <EmptyState
          icon={Layers}
          title="No performances match this combination"
          description="Try selecting All States or another regional category."
          action={
            <Button variant="outline" onClick={resetAll}>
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
    </div>
  );
}
