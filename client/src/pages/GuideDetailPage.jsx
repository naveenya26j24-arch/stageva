import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, BookOpen, CheckCircle2, Clock, ExternalLink, User } from 'lucide-react';
import { resourceService } from '../services/resourceService';
import { useAsync } from '../hooks/useAsync';
import { Badge } from '../components/common/Badge';
import { Button } from '../components/common/Button';
import { Card } from '../components/common/Card';
import { LoadingSpinner } from '../components/common/LoadingSpinner';
import './GuidesPage.css';

export function GuideDetailPage() {
  const { identifier } = useParams();
  const { data: guide, loading, error } = useAsync(
    () => resourceService.getGuide(identifier),
    [identifier]
  );

  if (loading) {
    return (
      <div className="container page-section">
        <LoadingSpinner label="Opening learning article..." />
      </div>
    );
  }

  if (error || !guide) {
    return (
      <div className="container page-section stack-md">
        <div className="error-banner">{error || 'Article not found.'}</div>
        <Link to="/guides">
          <Button variant="outline">
            <ArrowLeft size={16} /> Back to Learning Materials
          </Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="container page-section stack-lg">
      <Link to="/guides" className="detail-back">
        <ArrowLeft size={16} /> Back to Learning Materials
      </Link>

      <Card accentColor="#b8432b">
        <div className="guide-card__body stack-md">
          <div className="guide-card__meta" style={{ marginBottom: 0 }}>
            <Badge tone="secondary">{guide.category}</Badge>
            <span className="guide-card__time">
              <Clock size={14} /> {guide.readTimeMinutes} min read
            </span>
          </div>

          <h1 className="page-title">{guide.title}</h1>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 18, color: 'var(--text-muted)', fontSize: '0.88rem' }}>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
              <User size={15} /> Author: <strong>{guide.author || 'Stageva Editorial Collective'}</strong>
            </span>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
              <BookOpen size={15} /> Source: <strong>{guide.source || 'Stageva Folk Archive'}</strong>
            </span>
          </div>

          <p className="guide-card__summary" style={{ fontSize: '1.06rem' }}>
            {guide.summary}
          </p>

          <p className="guide-card__content" style={{ fontSize: '1rem', lineHeight: 1.75 }}>
            {guide.content}
          </p>

          {guide.keyTakeaways?.length > 0 ? (
            <div className="guide-card__takeaways">
              <h3>Key Takeaways</h3>
              <ul>
                {guide.keyTakeaways.map((point, idx) => (
                  <li key={idx}>
                    <CheckCircle2 size={15} />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}

          {guide.sourceUrl ? (
            <div>
              <a href={guide.sourceUrl} target="_blank" rel="noopener noreferrer">
                <Button variant="outline" size="sm">
                  <ExternalLink size={15} />
                  <span>Visit Reference Source</span>
                </Button>
              </a>
            </div>
          ) : null}
        </div>
      </Card>
    </div>
  );
}
