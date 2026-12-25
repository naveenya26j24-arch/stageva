import { useState } from 'react';
import { Link } from 'react-router-dom';
import { PlayCircle, Video, ArrowRight, ExternalLink } from 'lucide-react';
import { videoService } from '../services/videoService';
import { useAsync } from '../hooks/useAsync';
import { useDebounce } from '../hooks/useDebounce';
import { SearchFilterBar } from '../components/common/SearchFilterBar';
import { Card } from '../components/common/Card';
import { Badge } from '../components/common/Badge';
import { Button } from '../components/common/Button';
import { LoadingSpinner } from '../components/common/LoadingSpinner';
import { EmptyState } from '../components/common/EmptyState';
import './VideoLibraryPage.css';

const VIDEO_CATEGORIES = [
  'All',
  'Folk Dance',
  'Folk Theatre',
  'Percussion Ensemble',
  'Ritual & Narrative',
  'Stagecraft Tutorial',
];

function VideoThumb({ video }) {
  const [failed, setFailed] = useState(false);

  return (
    <div className="video-card__thumb">
      {video.thumbnailUrl && !failed ? (
        <img
          src={video.thumbnailUrl}
          alt={video.title}
          loading="lazy"
          onError={() => setFailed(true)}
        />
      ) : null}
      <div className="video-card__play">
        <PlayCircle size={44} />
      </div>
      <span className="video-card__duration">{video.duration}</span>
    </div>
  );
}

export function VideoLibraryPage() {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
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
            <Video size={14} /> Visual Performance Archive
          </span>
          <h1 className="page-title">Video Learning Library</h1>
          <p className="page-subtitle">
            Watch verified Indian folk performances, formation breakdowns, and percussion
            demonstrations through authorized external playback.
          </p>
        </div>

        <Link to="/guides">
          <Button variant="outline">Back to Learning Hub</Button>
        </Link>
      </div>

      <SearchFilterBar
        searchValue={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search folk videos (Karagattam, Theyyam, Parai)..."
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
          title="No videos match this filter"
          description="Try selecting All Categories or clearing your search."
        />
      ) : (
        <div className="grid-cards">
          {videos.map((video) => (
            <Card key={video._id} interactive className="video-card">
              <VideoThumb video={video} />
              <div className="video-card__body">
                <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8 }}>
                  <Badge tone="primary">{video.category}</Badge>
                  <Badge tone="neutral">{video.region}</Badge>
                </div>

                <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1.35rem' }}>
                  {video.title}
                </h3>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', flex: 1 }}>
                  {video.description}
                </p>

                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: 8,
                    paddingTop: 12,
                    borderTop: '1px solid var(--border-light)',
                  }}
                >
                  <a href={video.videoUrl} target="_blank" rel="noopener noreferrer">
                    <Button variant="outline" size="sm">
                      <ExternalLink size={14} />
                      <span>Watch</span>
                    </Button>
                  </a>

                  <Link to={`/videos/${video.slug}`} className="folk-card__link">
                    <span>Details</span>
                    <ArrowRight size={14} />
                  </Link>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
