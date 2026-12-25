import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Clock, MapPin, Users, ArrowRight } from 'lucide-react';
import { Card } from '../common/Card';
import { Badge } from '../common/Badge';
import { CategoryIllustration } from '../common/FolkIllustrations';
import './FolkFormCard.css';

const DIFFICULTY_TONE = {
  Beginner: 'success',
  Intermediate: 'accent',
  Advanced: 'primary',
};

export function FolkFormCard({ form }) {
  const [imgFailed, setImgFailed] = useState(false);

  return (
    <Card interactive accentColor={form.accentColor} className="folk-card">
      <div className="folk-card__banner" style={{ backgroundColor: form.accentColor }}>
        <span className="folk-card__category">{form.category}</span>
        <Badge tone={DIFFICULTY_TONE[form.difficulty] || 'neutral'}>{form.difficulty}</Badge>
      </div>

      {form.imageUrl && !imgFailed ? (
        <div className="folk-card__media">
          <img
            src={form.imageUrl}
            alt={`${form.title} — ${form.originPlace}`}
            loading="lazy"
            onError={() => setImgFailed(true)}
          />
          {form.imageAttribution ? (
            <span className="folk-card__attribution">{form.imageAttribution}</span>
          ) : null}
        </div>
      ) : (
        <CategoryIllustration category={form.category} accentColor={form.accentColor} />
      )}

      <div className="folk-card__body">
        <div className="folk-card__origin">
          <MapPin size={14} aria-hidden="true" />
          <span>
            {form.originPlace}
            {form.state ? ` • ${form.state}` : ''} · {form.region}
          </span>
        </div>

        <h3 className="folk-card__title">{form.title}</h3>
        <p className="folk-card__summary">{form.summary}</p>

        {form.instruments && form.instruments.length > 0 && (
          <div className="folk-card__tags">
            {form.instruments.slice(0, 3).map((instrument) => (
              <span key={instrument} className="folk-card__tag">
                {instrument}
              </span>
            ))}
          </div>
        )}

        <div className="folk-card__footer">
          <div className="folk-card__meta">
            <span>
              <Clock size={14} aria-hidden="true" /> {form.estimatedPrepWeeks} wks prep
            </span>
            <span>
              <Users size={14} aria-hidden="true" /> {form.idealGroupSize}
            </span>
          </div>

          <Link to={`/explore/${form.slug}`} className="folk-card__link">
            <span>Explore guide</span>
            <ArrowRight size={15} aria-hidden="true" />
          </Link>
        </div>
      </div>
    </Card>
  );
}
