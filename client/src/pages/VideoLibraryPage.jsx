import { useState } from 'react';
import { Link } from 'react-router-dom';
import { PlayCircle, Video, ArrowRight, Bookmark } from 'lucide-react';
import { videoService } from '../services/videoService';
import { useAsync } from '../hooks/useAsync';
import { useDebounce } from '../hooks/useDebounce';
import { SearchFilterBar } from '../components/common/SearchFilterBar';
import { Card } from '../components/common/Card';
import { Badge } from '../components/common/Badge';
import { Button } from '../components/common/Button';
import { LoadingSpinner } from '../components/common/LoadingSpinner';
import { EmptyState } from '../components/common/EmptyState';
import { CategoryIllustration } from '../components/common/FolkIllustrations';
import './VideoLibraryPage.css';

const VIDEO_CATEGORIES = [
  'All',
  'Folk Dance',
  'Folk Theatre',
  'Percussion Ensemble',
  'Ritual & Narrative',
];

export function VideoLibraryPage() {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [failedThumbs, setFailedThumbs] = useState({});
  const debouncedSearch = useDebounce(search, 220);

  const { data: videos, loading, error } = useAsync(
    () => videoService.list({ search: debouncedSearch, category }),
    [debouncedSearch, category]
  );

  return (
    <div className="container page-section">
      <div className="page-header">
        <div>
          <span className="page-eyebrow">
            <Video size={14} /> Visual Reference Archive
          </span>
          <h1 className="page-title">Folk Performance Video Library</h1>
          <p className="page-subtitle">
            Explore curated Indian folk performance references with descriptions, categories,
            related traditions, and authorized external playback.
          </p>
        </div>
        <Link to="/guides">
          <Button variant="outline">Back to Learning Hub</Button>
        </Link>
      </div>

      <SearchFilterBar
        searchValue={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search video title, rhythm, or region..."
        onReset={() => {
          setSearch('');
          setCategory('All');
        }}
        filters={[
          { label: 'Categories', value: category, onChange: setCategory, options: VIDEO_CATEGORIES },
        ]}
      />

      {error ? <div className="error-banner">{error}</div> : null}

      {loading ? (
        <LoadingSpinner label="Loading video library..." />
      ) : !videos || videos.length === 0 ? (
        <EmptyState
          icon={Video}
          title="No videos match your filter"
          description="Try another category or clear your search query."
        />
      ) : (
        <div className="grid-cards">
          {videos.map((video) => (
            <Card key={video._id} interactive className="video-card" style={{ display: 'flex', flexDirection: 'column' }}>
              <Link to={`/videos/${video.slug}`} className="video-card__thumb">
                {video.thumbnailUrl && !failedThumbs[video._id] ? (
                  <img
                    src={video.thumbnailUrl}
                    alt={video.title}
                    loading="lazy"
                    onError={() => setFailedThumbs((p) => ({ ...p, [video._id]: true }))}
                  />
                ) : (
                  <CategoryIllustration category={video.category} />
                )}
                <span className="video-card__play-badge">
                  <PlayCircle size={42} />
                </span>
                <span className="video-card__duration">{video.duration}</span>
              </Link>

              <div className="video-card__body">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                  <Badge tone="secondary">{video.category}</Badge>
                  <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                    {video.region}
                  </span>
                </div>

                <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1.35rem' }}>
                  {video.title}
                </h3>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', flex: 1 }}>
                  {video.description}
                </p>

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: 10, borderTop: '1px solid var(--border-light)' }}>
                  <Link to={`/videos/${video.slug}`} className="folk-card__link">
                    <span>Video Details</span>
                    <ArrowRight size={15} />
                  </Link>
                  <a href={video.videoUrl} target="_blank" rel="noopener noreferrer">
                    <Button variant="outline" size="sm">
                      <PlayCircle size={14} />
                      <span>Watch</span>
                    </Button>
                  </a>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
