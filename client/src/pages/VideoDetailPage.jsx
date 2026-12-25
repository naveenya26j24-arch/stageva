import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Clock, ExternalLink, PlayCircle } from 'lucide-react';
import { videoService } from '../services/videoService';
import { useAsync } from '../hooks/useAsync';
import { Card } from '../components/common/Card';
import { Badge } from '../components/common/Badge';
import { Button } from '../components/common/Button';
import { BookmarkButton } from '../components/common/BookmarkButton';
import { LoadingSpinner } from '../components/common/LoadingSpinner';

export function VideoDetailPage({ showToast }) {
  const { identifier } = useParams();
  const { data: video, loading, error } = useAsync(
    () => videoService.getById(identifier),
    [identifier]
  );

  if (loading) {
    return (
      <div className="container page-section">
        <LoadingSpinner label="Loading video details..." />
      </div>
    );
  }

  if (error || !video) {
    return (
      <div className="container page-section stack-md">
        <div className="error-banner">{error || 'Video not found.'}</div>
        <Link to="/videos">
          <Button variant="outline">
            <ArrowLeft size={16} /> Back to Video Library
          </Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="container page-section stack-lg">
      <Link to="/videos" className="detail-back">
        <ArrowLeft size={16} /> Back to Video Library
      </Link>

      <Card accentColor="#b8432b">
        <div style={{ padding: 26 }} className="stack-md">
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, alignItems: 'center' }}>
            <Badge tone="secondary">{video.category}</Badge>
            <Badge tone="neutral">{video.region}</Badge>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5, fontSize: '0.84rem', color: 'var(--text-muted)' }}>
              <Clock size={14} /> {video.duration}
            </span>
          </div>

          <h1 className="page-title">{video.title}</h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '1.02rem' }}>{video.description}</p>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }}>
            <BookmarkButton
              itemType="video"
              itemId={video._id}
              title={video.title}
              subtitle={video.region}
              category={video.category}
              routePath={`/videos/${video.slug}`}
              size="lg"
              showToast={showToast}
            />
            <a href={video.videoUrl} target="_blank" rel="noopener noreferrer">
              <Button size="lg">
                <PlayCircle size={18} />
                <span>Play on External Source</span>
                <ExternalLink size={15} />
              </Button>
            </a>
            {video.folkFormSlug ? (
              <Link to={`/explore/${video.folkFormSlug}`}>
                <Button variant="outline" size="lg">View Performance Guide</Button>
              </Link>
            ) : null}
          </div>
          <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
            Source: {video.sourceLabel}
          </p>
        </div>
      </Card>

      {video.relatedVideos?.length > 0 ? (
        <section className="stack-md">
          <h2 style={{ fontSize: '1.6rem' }}>Related Videos</h2>
          <div className="grid-cards">
            {video.relatedVideos.map((rel) => (
              <Card key={rel._id} interactive>
                <div style={{ padding: 18 }} className="stack-sm">
                  <Badge tone="secondary">{rel.category}</Badge>
                  <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1.25rem' }}>
                    {rel.title}
                  </h3>
                  <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
                    {rel.description}
                  </p>
                  <Link to={`/videos/${rel.slug}`} className="folk-card__link">
                    <span>Open Video</span>
                  </Link>
                </div>
              </Card>
            ))}
          </div>
        </section>
      ) : null}
    </div>
  );
}
