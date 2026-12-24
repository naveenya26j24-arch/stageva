import { MapPin, Clock, ArrowRight, CalendarPlus } from 'lucide-react';
import Badge from '../common/Badge';
import Button from '../common/Button';
import Card from '../common/Card';
import FolkIcon from '../common/FolkIcon';
import { CategoryIllustration } from '../common/FolkIllustrations';

const difficultyVariant = {
  Beginner: 'success',
  Intermediate: 'warning',
  Advanced: 'danger',
};

export default function FolkFormCard({ form, onStartPlan }) {
  return (
    <Card
      as="article"
      variant="elevated"
      interactive
      accentColor={form.accentColor || 'var(--brand-terracotta)'}
      style={{ display: 'flex', flexDirection: 'column' }}
    >
      <CategoryIllustration
        category={form.category}
        accentColor={form.accentColor || '#b84a2c'}
      />

      <div
        className="card-body"
        style={{ display: 'flex', flexDirection: 'column', gap: '0.78rem', flex: 1 }}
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

        <p
          style={{
            color: 'var(--md-sys-color-on-surface-variant)',
            fontSize: '0.92rem',
            flex: 1,
            marginBottom: 0,
          }}
        >
          {form.summary}
        </p>

        {form.instruments?.length > 0 ? (
          <div className="row-wrap" style={{ gap: '0.4rem' }}>
            <span style={{ color: 'var(--ink-muted)', display: 'inline-flex' }}>
              <FolkIcon name="dhol" size={15} />
            </span>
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
            paddingTop: '0.72rem',
            borderTop: '1px solid var(--md-sys-color-outline-variant)',
          }}
        >
          <span className="row-wrap muted-text" style={{ fontSize: '0.82rem' }}>
            <Clock size={14} />
            <span>~{form.estimatedPrepWeeks} wks prep</span>
          </span>

          <div className="row-wrap" style={{ gap: '0.45rem' }}>
            {onStartPlan ? (
              <Button
                variant="tonal"
                size="sm"
                onClick={() => onStartPlan(form)}
                title="Create a performance plan for this form"
              >
                <CalendarPlus size={14} />
                <span>Plan</span>
              </Button>
            ) : null}
            <Button to={`/explore/${form.slug}`} variant="filled" size="sm">
              <span>Explore</span>
              <ArrowRight size={14} />
            </Button>
          </div>
        </div>
      </div>
    </Card>
  );
}
