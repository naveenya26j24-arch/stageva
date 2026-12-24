import { Calendar, MapPin, Users, ArrowRight, Trash2 } from 'lucide-react';
import Badge from '../common/Badge';
import Button from '../common/Button';
import Card from '../common/Card';
import FolkIcon from '../common/FolkIcon';

const statusVariants = {
  Draft: 'default',
  Rehearsing: 'warning',
  'Stage-Ready': 'success',
  Completed: 'info',
};

export default function PlanCard({ plan, onDelete }) {
  const readiness = plan.readinessPercentage ?? 0;
  const completedCount = (plan.checklist || []).filter((i) => i.completed).length;
  const totalCount = (plan.checklist || []).length;

  return (
    <Card
      as="article"
      variant="elevated"
      interactive
      accentColor={plan.folkForm?.accentColor || 'var(--brand-indigo)'}
    >
      <div className="card-body stack-sm">
        <div className="row-wrap" style={{ justifyContent: 'space-between' }}>
          <Badge variant={statusVariants[plan.status] || 'default'}>{plan.status}</Badge>
          <Badge variant="outline">
            <FolkIcon name="stage" size={12} />
            {plan.stageType}
          </Badge>
        </div>

        <div>
          <h3 style={{ marginBottom: '0.2rem' }}>{plan.title}</h3>
          <div className="muted-text" style={{ fontSize: '0.88rem' }}>
            Tradition: <strong>{plan.folkFormTitle}</strong>
          </div>
        </div>

        <div
          className="stack-sm"
          style={{
            gap: '0.35rem',
            fontSize: '0.86rem',
            color: 'var(--md-sys-color-on-surface-variant)',
          }}
        >
          <div className="row-wrap" style={{ gap: '0.45rem' }}>
            <Users size={14} />
            <span>{plan.performerGroup}</span>
          </div>
          <div className="row-wrap" style={{ gap: '0.45rem' }}>
            <MapPin size={14} />
            <span>{plan.venue}</span>
          </div>
          {plan.eventDate ? (
            <div className="row-wrap" style={{ gap: '0.45rem' }}>
              <Calendar size={14} />
              <span>Stage date: {plan.eventDate}</span>
            </div>
          ) : null}
        </div>

        <div>
          <div
            className="row-wrap"
            style={{
              justifyContent: 'space-between',
              fontSize: '0.82rem',
              marginBottom: '0.35rem',
            }}
          >
            <span>
              Readiness ({completedCount}/{totalCount} tasks)
            </span>
            <strong>{readiness}%</strong>
          </div>
          <div className="progress-track">
            <div className="progress-fill" style={{ width: `${readiness}%` }} />
          </div>
        </div>

        <div
          className="row-wrap"
          style={{
            justifyContent: 'space-between',
            paddingTop: '0.6rem',
            borderTop: '1px solid var(--md-sys-color-outline-variant)',
          }}
        >
          <span className="muted-text" style={{ fontSize: '0.82rem' }}>
            {(plan.rehearsalSessions || []).length} rehearsal(s) logged
          </span>

          <div className="row-wrap" style={{ gap: '0.45rem' }}>
            {onDelete ? (
              <Button
                variant="danger"
                size="sm"
                iconOnly
                onClick={() => onDelete(plan)}
                aria-label={`Delete ${plan.title}`}
              >
                <Trash2 size={14} />
              </Button>
            ) : null}
            <Button to={`/planner/${plan._id}`} variant="filled" size="sm">
              <span>Open Plan</span>
              <ArrowRight size={14} />
            </Button>
          </div>
        </div>
      </div>
    </Card>
  );
}
