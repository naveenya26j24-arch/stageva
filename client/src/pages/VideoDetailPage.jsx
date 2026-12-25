import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Clock, ExternalLink, PlayCircle } from 'lucide-react';
import { videoService } from '../services/videoService';
import { useAsync } from '../hooks/useAsync';
import { Card } from '../components/common/Card';
import { Badge } from '../components/common/Badge';
import { Button } from '../components/common/Button';
import { LoadingSpinner } from '../components/common/LoadingSpinner';

export function VideoDetailPage() {
  const { identifier } = useParams();
  const [imgFailed, setImgFailed] = useState(false);

  const { data: video, loading, error } = useAsync(
    () => videoService.getByIdentifier(identifier),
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
        <div style={{ padding: 24 }} className="stack-md">
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, justifyContent: 'space-between' }}>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              <Badge tone="primary">{video.category}</Badge>
              <Badge tone="neutral">{video.region}</Badge>
            </div>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5, fontSize: '0.85rem', color: 'var(--text-muted)' }}>
              <Clock size={14} /> {video.duration}
            </span>
          </div>

          <h1 className="page-title">{video.title}</h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '1.02rem' }}>{video.description}</p>

          {video.thumbnailUrl && !imgFailed ? (
            <div
              style={{
                borderRadius: 14,
                overflow: 'hidden',
                maxHeight: 340,
                border: '1px solid var(--border-light)',
              }}
            >
              <img
                src={video.thumbnailUrl}
                alt={video.title}
                style={{ width: '100%', maxHeight: 340, objectFit: 'cover' }}
                onError={() => setImgFailed(true)}
              />
            </div>
          ) : null}

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, alignItems: 'center' }}>
            <a href={video.videoUrl} target="_blank" rel="noopener noreferrer">
              <Button variant="primary" size="lg">
                <PlayCircle size={18} />
                <span>Open Authorized External Playback</span>
                <ExternalLink size={15} />
              </Button>
            </a>
            {video.folkFormSlug ? (
              <Link to={`/explore/${video.folkFormSlug}`}>
                <Button variant="outline">View Folk Tradition Guide</Button>
              </Link>
            ) : null}
          </div>

          <p style={{ fontSize: '0.84rem', color: 'var(--text-muted)' }}>
            Playback Source: {video.sourceLabel}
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
                  <h3 style={{ fontSize: '1.15rem' }}>{rel.title}</h3>
                  <Link to={`/videos/${rel.slug}`} className="folk-card__link">
                    Watch details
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
