import { Clock } from 'lucide-react';
import Badge from '../common/Badge';
import Card from '../common/Card';
import FolkIcon from '../common/FolkIcon';

const categoryIconMap = {
  Stagecraft: 'stage',
  'Costume & Props': 'mask',
  'Rhythm & Acoustics': 'dhol',
  'Warm-Up & Injury Care': 'ghungroo',
  Glossary: 'lotus',
};

export default function StageGuideCard({ guide }) {
  const iconName = categoryIconMap[guide.category] || 'mandala';

  return (
    <Card as="article" variant="elevated" interactive>
      <div className="card-body stack-sm">
        <div className="row-wrap" style={{ justifyContent: 'space-between' }}>
          <Badge variant="info">
            <FolkIcon name={iconName} size={13} />
            {guide.category}
          </Badge>
          <span className="row-wrap muted-text" style={{ fontSize: '0.82rem' }}>
            <Clock size={14} />
            <span>{guide.readTimeMinutes} min read</span>
          </span>
        </div>

        <h3 style={{ marginBottom: '0.15rem' }}>{guide.title}</h3>
        <p style={{ color: 'var(--md-sys-color-on-surface-variant)', marginBottom: '0.25rem' }}>
          {guide.summary}
        </p>

        {guide.keyPoints?.length > 0 ? (
          <ul style={{ color: 'var(--md-sys-color-on-surface)', fontSize: '0.92rem' }}>
            {guide.keyPoints.map((point, idx) => (
              <li key={idx} style={{ marginBottom: '0.32rem' }}>
                {point}
              </li>
            ))}
          </ul>
        ) : null}

        {guide.applicableCategories?.length > 0 ? (
          <div className="row-wrap" style={{ paddingTop: '0.4rem' }}>
            {guide.applicableCategories.map((cat) => (
              <Badge key={cat} variant="outline">
                {cat}
              </Badge>
            ))}
          </div>
        ) : null}
      </div>
    </Card>
  );
}
