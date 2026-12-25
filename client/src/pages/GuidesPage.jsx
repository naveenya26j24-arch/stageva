import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  BookOpen,
  Clock,
  CheckCircle2,
  ArrowRight,
  User,
  ExternalLink,
  Bookmark,
} from 'lucide-react';
import { resourceService } from '../services/resourceService';
import { useAsync } from '../hooks/useAsync';
import { useDebounce } from '../hooks/useDebounce';
import { SearchFilterBar } from '../components/common/SearchFilterBar';
import { Badge } from '../components/common/Badge';
import { Button } from '../components/common/Button';
import { Card } from '../components/common/Card';
import { LoadingSpinner } from '../components/common/LoadingSpinner';
import { EmptyState } from '../components/common/EmptyState';
import './GuidesPage.css';

const GUIDE_CATEGORIES = [
  'All',
  'Cultural Heritage',
  'Stagecraft',
  'Costume & Props',
  'Rhythm & Cueing',
  'Warm-up & Safety',
  'Glossary',
];

function readSavedGuides() {
  try {
    return JSON.parse(localStorage.getItem('stageva_saved_guides') || '[]');
  } catch {
    return [];
  }
}

export function GuidesPage() {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [savedIds, setSavedIds] = useState(readSavedGuides);
  const debouncedSearch = useDebounce(search, 250);

  const {
    data: guides,
    loading,
    error,
  } = useAsync(
    () => resourceService.listGuides({ search: debouncedSearch, category }),
    [debouncedSearch, category]
  );

  function toggleSaved(guideId) {
    setSavedIds((prev) => {
      const next = prev.includes(guideId)
        ? prev.filter((id) => id !== guideId)
        : [...prev, guideId];
      try {
        localStorage.setItem('stageva_saved_guides', JSON.stringify(next));
      } catch {
        // Ignore storage errors
      }
      return next;
    });
  }

  return (
    <div className="container page-section">
      <div className="page-header">
        <div>
          <span className="page-eyebrow">
            <BookOpen size={14} /> Cultural Articles &amp; Stagecraft
          </span>
          <h1 className="page-title">Learning Materials &amp; Guides</h1>
          <p className="page-subtitle">
            Read folk-culture articles, stagecraft manuals, acoustic cueing tips, and glossary
            references complete with authors and attributed sources.
          </p>
        </div>

        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <Link to="/videos">
            <Button variant="outline">Video Library</Button>
          </Link>
          <Link to="/gallery">
            <Button variant="outline">Image Gallery</Button>
          </Link>
          <Link to="/quiz">
            <Button variant="secondary">Knowledge Quiz</Button>
          </Link>
        </div>
      </div>

      <SearchFilterBar
        searchValue={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search articles, authors, rhythm tips, or glossary terms..."
        onReset={() => {
          setSearch('');
          setCategory('All');
        }}
        filters={[
          { label: 'Topics', value: category, onChange: setCategory, options: GUIDE_CATEGORIES },
        ]}
      />

      {error && <div className="error-banner">{error}</div>}

      {loading ? (
        <LoadingSpinner label="Loading learning materials..." />
      ) : !guides || guides.length === 0 ? (
        <EmptyState
          icon={BookOpen}
          title="No learning articles match your filter"
          description="Try another topic category or clear the search input."
        />
      ) : (
        <div className="guides-list">
          {guides.map((guide) => {
            const isBookmarked = savedIds.includes(guide._id);
            const detailPath = `/guides/${guide.slug || guide._id}`;

            return (
              <Card key={guide._id} className="guide-card">
                <div className="guide-card__body">
                  <div className="guide-card__meta">
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                      <Badge tone="secondary">{guide.category}</Badge>
                      <span className="guide-card__time">
                        <User size={13} aria-hidden="true" />{' '}
                        {guide.author || 'Stageva Editorial Collective'}
                      </span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <span className="guide-card__time">
                        <Clock size={14} aria-hidden="true" /> {guide.readTimeMinutes} min read
                      </span>
                      <Button
                        variant={isBookmarked ? 'primary' : 'outline'}
                        size="sm"
                        onClick={() => toggleSaved(guide._id)}
                        aria-label={isBookmarked ? 'Remove bookmark' : 'Bookmark article'}
                      >
                        <Bookmark size={14} />
                        <span>{isBookmarked ? 'Saved' : 'Save'}</span>
                      </Button>
                    </div>
                  </div>

                  <Link to={detailPath}>
                    <h2 className="guide-card__title">{guide.title}</h2>
                  </Link>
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

                  <div
                    style={{
                      marginTop: 16,
                      paddingTop: 14,
                      borderTop: '1px solid var(--border-light)',
                      display: 'flex',
                      flexWrap: 'wrap',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      gap: 10,
                    }}
                  >
                    <span style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                      Source: <strong>{guide.source || 'Stageva Archive'}</strong>
                      {guide.sourceUrl ? (
                        <>
                          {' · '}
                          <a
                            href={guide.sourceUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            style={{ color: 'var(--brand-primary)', fontWeight: 600 }}
                          >
                            Reference <ExternalLink size={12} style={{ display: 'inline' }} />
                          </a>
                        </>
                      ) : null}
                    </span>

                    <Link to={detailPath} className="folk-card__link">
                      <span>Read full article</span>
                      <ArrowRight size={15} />
                    </Link>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
