import { useState } from 'react';
import { BookOpen, Clock, CheckCircle2 } from 'lucide-react';
import { resourceService } from '../services/resourceService';
import { useAsync } from '../hooks/useAsync';
import { useDebounce } from '../hooks/useDebounce';
import { SearchFilterBar } from '../components/common/SearchFilterBar';
import { Badge } from '../components/common/Badge';
import { Card } from '../components/common/Card';
import { LoadingSpinner } from '../components/common/LoadingSpinner';
import { EmptyState } from '../components/common/EmptyState';
import './GuidesPage.css';

const GUIDE_CATEGORIES = [
  'All',
  'Stagecraft',
  'Costume & Props',
  'Rhythm & Cueing',
  'Warm-up & Safety',
  'Glossary',
];

export function GuidesPage() {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const debouncedSearch = useDebounce(search, 250);

  const {
    data: guides,
    loading,
    error,
  } = useAsync(
    () => resourceService.listGuides({ search: debouncedSearch, category }),
    [debouncedSearch, category]
  );

  return (
    <div className="container page-section">
      <div className="page-header">
        <div>
          <span className="page-eyebrow">
            <BookOpen size={14} /> Practical Stage Knowledge
          </span>
          <h1 className="page-title">Stagecraft &amp; Learning Guides</h1>
          <p className="page-subtitle">
            Concise field manuals on folk percussion miking, costume handling, rhythmic cueing,
            warm-ups, and shared terminology.
          </p>
        </div>
      </div>

      <SearchFilterBar
        searchValue={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search stagecraft guides, rhythm tips, or glossary terms..."
        filters={[
          { label: 'Topics', value: category, onChange: setCategory, options: GUIDE_CATEGORIES },
        ]}
      />

      {error && <div className="error-banner">{error}</div>}

      {loading ? (
        <LoadingSpinner label="Loading stagecraft guides..." />
      ) : !guides || guides.length === 0 ? (
        <EmptyState
          icon={BookOpen}
          title="No guides match your filter"
          description="Try another topic category or clear the search input."
        />
      ) : (
        <div className="guides-list">
          {guides.map((guide) => (
            <Card key={guide._id} className="guide-card">
              <div className="guide-card__body">
                <div className="guide-card__meta">
                  <Badge tone="secondary">{guide.category}</Badge>
                  <span className="guide-card__time">
                    <Clock size={14} aria-hidden="true" /> {guide.readTimeMinutes} min read
                  </span>
                </div>

                <h2 className="guide-card__title">{guide.title}</h2>
                <p className="guide-card__summary">{guide.summary}</p>
                <p className="guide-card__content">{guide.content}</p>

                {guide.keyTakeaways?.length > 0 && (
                  <div className="guide-card__takeaways">
                    <h3>Key Takeaways</h3>
                    <ul>
                      {guide.keyTakeaways.map((point, idx) => (
                        <li key={idx}>
                          <CheckCircle2 size={15} aria-hidden="true" />
                          <span>{point}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
