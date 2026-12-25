import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Calendar, Edit3, MapPin, Trash2, Users, BookOpen } from 'lucide-react';
import { planService } from '../services/planService';
import { useAsync } from '../hooks/useAsync';
import { Badge } from '../components/common/Badge';
import { Button } from '../components/common/Button';
import { LoadingSpinner } from '../components/common/LoadingSpinner';
import { ChecklistSection } from '../components/planner/ChecklistSection';
import { RehearsalScheduleSection } from '../components/planner/RehearsalScheduleSection';
import { PlanFormModal } from '../components/planner/PlanFormModal';
import './PlanDetailPage.css';

export function PlanDetailPage({ showToast }) {
  const { id } = useParams();
  const navigate = useNavigate();
  const [editOpen, setEditOpen] = useState(false);

  const {
    data: plan,
    setData: setPlan,
    loading,
    error,
  } = useAsync(() => planService.getById(id), [id]);

  const handleUpdatePlan = async (updates) => {
    const updated = await planService.update(id, updates);
    setPlan(updated);
    showToast('Performance plan updated.');
  };

  const handleDeletePlan = async () => {
    if (!window.confirm(`Delete "${plan.title}" permanently?`)) return;
    await planService.remove(id);
    showToast('Performance plan deleted.');
    navigate('/planner');
  };

  const handleAddChecklist = async (item) => {
    const updated = await planService.addChecklistItem(id, item);
    setPlan(updated);
    showToast('Checklist task added.');
  };

  const handleToggleChecklist = async (itemId, completedOrUpdates) => {
    const updated = await planService.toggleChecklistItem(id, itemId, completedOrUpdates);
    setPlan(updated);
    if (typeof completedOrUpdates === 'object') {
      showToast('Task updated.');
    }
  };

  const handleRemoveChecklist = async (itemId) => {
    const updated = await planService.removeChecklistItem(id, itemId);
    setPlan(updated);
  };

  const handleAddRehearsal = async (session) => {
    const updated = await planService.addRehearsal(id, session);
    setPlan(updated);
    showToast('Rehearsal session scheduled.');
  };

  const handleRemoveRehearsal = async (sessionId) => {
    const updated = await planService.removeRehearsal(id, sessionId);
    setPlan(updated);
  };

  if (loading) {
    return (
      <div className="container page-section">
        <LoadingSpinner label="Opening performance workspace..." />
      </div>
    );
  }

  if (error || !plan) {
    return (
      <div className="container page-section stack-md">
        <div className="error-banner">{error || 'Performance plan not found.'}</div>
        <div>
          <Link to="/planner">
            <Button variant="outline">
              <ArrowLeft size={16} /> Back to Planner
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="container page-section">
      <Link to="/planner" className="detail-back">
        <ArrowLeft size={16} /> Back to all performance plans
      </Link>

      <div className="plan-header">
        <div className="plan-header__top">
          <div className="plan-header__badges">
            <Badge tone="primary">{plan.status}</Badge>
            <Badge tone="secondary">{plan.folkFormName}</Badge>
            {plan.performanceType ? <Badge tone="neutral">{plan.performanceType}</Badge> : null}
            <Badge tone="accent">{plan.readinessPercent ?? 0}% Ready</Badge>
          </div>

          <div className="plan-header__actions">
            {plan.folkForm?.slug && (
              <Link to={`/explore/${plan.folkForm.slug}`}>
                <Button variant="outline" size="sm">
                  <BookOpen size={15} /> Tradition Guide
                </Button>
              </Link>
            )}
            <Button variant="outline" size="sm" onClick={() => setEditOpen(true)}>
              <Edit3 size={15} /> Edit Details
            </Button>
            <Button variant="danger" size="sm" onClick={handleDeletePlan}>
              <Trash2 size={15} /> Delete
            </Button>
          </div>
        </div>

        <h1 className="plan-header__title">{plan.title}</h1>
        {plan.description ? (
          <p style={{ marginTop: 8, color: 'var(--text-secondary)', fontSize: '0.98rem' }}>
            {plan.description}
          </p>
        ) : null}

        <div className="plan-header__meta">
          <span>
            <Users size={15} /> {plan.performerGroup}
          </span>
          <span>
            <MapPin size={15} /> {plan.venue} · {plan.stageType}
          </span>
          {plan.eventDate && (
            <span>
              <Calendar size={15} /> Event Date: {plan.eventDate}
              {plan.eventTime ? ` at ${plan.eventTime}` : ''}
            </span>
          )}
        </div>

        {(plan.costumeNotes || plan.musicAndCueNotes || plan.additionalNotes) && (
          <div className="plan-notes-grid">
            {plan.costumeNotes && (
              <div className="plan-note-box">
                <strong>Costume &amp; Prop Notes</strong>
                <p>{plan.costumeNotes}</p>
              </div>
            )}
            {plan.musicAndCueNotes && (
              <div className="plan-note-box">
                <strong>Music &amp; Cue Notes</strong>
                <p>{plan.musicAndCueNotes}</p>
              </div>
            )}
            {plan.additionalNotes && (
              <div className="plan-note-box">
                <strong>Additional Details</strong>
                <p>{plan.additionalNotes}</p>
              </div>
            )}
          </div>
        )}
      </div>

      <div className="workspace-columns">
        <ChecklistSection
          checklist={plan.checklist}
          onAdd={handleAddChecklist}
          onToggle={handleToggleChecklist}
          onUpdate={handleToggleChecklist}
          onRemove={handleRemoveChecklist}
        />

        <RehearsalScheduleSection
          rehearsals={plan.rehearsals}
          onAdd={handleAddRehearsal}
          onRemove={handleRemoveRehearsal}
        />
      </div>

      <PlanFormModal
        isOpen={editOpen}
        onClose={() => setEditOpen(false)}
        onSubmit={handleUpdatePlan}
        initialPlan={plan}
      />
    </div>
  );
}
