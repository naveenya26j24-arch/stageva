import { Link } from 'react-router-dom';
import { MapPin, Clock, Music, ArrowRight, CalendarPlus } from 'lucide-react';
import Badge from '../common/Badge';

const difficultyVariant = {
  Beginner: 'success',
  Intermediate: 'warning',
  Advanced: 'danger',
};

export default function FolkFormCard({ form, onStartPlan }) {
  return (
    <article className="card card-interactive stack-sm" style={{ display: 'flex', flexDirection: 'column' }}>
      <div
        className="card-accent-strip"
        style={{ backgroundColor: form.accentColor || 'var(--brand-terracotta)' }}
      />
      <div
        className="card-body"
        style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', flex: 1 }}
      >
        <div className="row-wrap" style={{ justifyContent: 'space-between' }}>
          <Badge variant="info">{form.category}</Badge>
          <Badge variant={difficultyVariant[form.difficulty] || 'default'}>
            {form.difficulty}
          </Badge>
        </div>

        <div>
          <h3 style={{ marginBottom: '0.25rem' }}>{form.title}</h3>
          <div className="row-wrap muted-text" style={{ fontSize: '0.84rem' }}>
            <MapPin size={14} />
            <span>
              {form.originPlace} ({form.region})
            </span>
          </div>
        </div>

        <p style={{ color: 'var(--ink-secondary)', fontSize: '0.92rem', flex: 1, marginBottom: 0 }}>
          {form.summary}
        </p>

        {form.instruments?.length > 0 ? (
          <div className="row-wrap" style={{ gap: '0.4rem' }}>
            <Music size={14} color="var(--ink-muted)" />
            {form.instruments.slice(0, 3).map((instrument) => (
              <Badge key={instrument} variant="outline">
                {instrument}
              </Badge>
            ))}
          </div>
        ) : null}

        <div
          className="row-wrap"
          style={{
            justifyContent: 'space-between',
            paddingTop: '0.65rem',
            borderTop: '1px solid var(--border-subtle)',
          }}
        >
          <span className="row-wrap muted-text" style={{ fontSize: '0.82rem' }}>
            <Clock size={14} />
            <span>~{form.estimatedPrepWeeks} wks prep</span>
          </span>

          <div className="row-wrap" style={{ gap: '0.45rem' }}>
            {onStartPlan ? (
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => onStartPlan(form)}
                title="Create a performance plan for this form"
              >
                <CalendarPlus size={14} />
                <span>Plan</span>
              </button>
            ) : null}
            <Link to={`/explore/${form.slug}`} className="btn btn-primary btn-sm">
              <span>Explore</span>
              <ArrowRight size={14} />
            </Link>
          </div>
        </div>
      </div>
    </article>
  );
}
