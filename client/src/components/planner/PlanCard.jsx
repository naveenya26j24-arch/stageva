import { Link } from 'react-router-dom';
import { Calendar, MapPin, Users, ArrowRight, Trash2 } from 'lucide-react';
import { Card } from '../common/Card';
import { Badge } from '../common/Badge';
import './PlanCard.css';

const STATUS_TONE = {
  Draft: 'neutral',
  Rehearsing: 'accent',
  'Stage-Ready': 'success',
  Completed: 'secondary',
};

export function PlanCard({ plan, onDelete }) {
  const readiness = plan.readinessPercent ?? 0;
  const doneCount = (plan.checklist || []).filter((item) => item.completed).length;
  const totalCount = (plan.checklist || []).length;

  return (
    <Card interactive className="plan-card">
      <div className="plan-card__body">
        <div className="plan-card__top">
          <Badge tone={STATUS_TONE[plan.status] || 'neutral'}>{plan.status}</Badge>
          <span className="plan-card__form-name">{plan.folkFormName}</span>
        </div>

        <h3 className="plan-card__title">{plan.title}</h3>
        {plan.description ? (
          <p style={{ fontSize: '0.86rem', color: 'var(--text-secondary)', marginTop: 4 }}>
            {plan.description}
          </p>
        ) : null}

        <div className="plan-card__meta">
          <span>
            <Users size={14} aria-hidden="true" /> {plan.performerGroup}
          </span>
          <span>
            <MapPin size={14} aria-hidden="true" /> {plan.venue} ({plan.stageType})
          </span>
          {plan.eventDate && (
            <span>
              <Calendar size={14} aria-hidden="true" /> {plan.eventDate}
              {plan.eventTime ? ` at ${plan.eventTime}` : ''}
            </span>
          )}
        </div>

        <div className="plan-card__progress-wrap">
          <div className="plan-card__progress-header">
            <span>Checklist Readiness</span>
            <strong>
              {readiness}% ({doneCount}/{totalCount})
            </strong>
          </div>
          <div className="plan-card__progress-bar" aria-hidden="true">
            <div className="plan-card__progress-fill" style={{ width: `${readiness}%` }} />
          </div>
        </div>

        <div className="plan-card__footer">
          <Link to={`/planner/${plan._id}`} className="plan-card__open">
            <span>Open workspace</span>
            <ArrowRight size={15} aria-hidden="true" />
          </Link>

          {onDelete && (
            <button
              type="button"
              className="plan-card__delete"
              onClick={() => onDelete(plan)}
              aria-label={`Delete ${plan.title}`}
            >
              <Trash2 size={15} />
            </button>
          )}
        </div>
      </div>
    </Card>
  );
}
