import { useEffect, useState } from 'react';
import { Modal } from '../common/Modal';
import { Button } from '../common/Button';

const STAGE_TYPES = [
  'Proscenium',
  'Open-Air Courtyard',
  'Circular / Arena',
  'Street Procession',
  'Classroom / Studio',
];

const PERFORMANCE_TYPES = [
  'Folk Dance',
  'Folk Theatre',
  'Percussion Ensemble',
  'Ritual & Narrative',
  'Cultural Showcase',
  'Festival Competition',
];

const STATUSES = ['Draft', 'Rehearsing', 'Stage-Ready', 'Completed'];

export function PlanFormModal({
  isOpen,
  onClose,
  onSubmit,
  folkForms = [],
  defaultFolkFormId = '',
  initialPlan = null,
}) {
  const [form, setForm] = useState({
    title: '',
    description: '',
    performanceType: 'Folk Dance',
    folkFormId: defaultFolkFormId || '',
    folkFormName: '',
    performerGroup: 'Learner Ensemble',
    eventDate: '',
    eventTime: '',
    venue: 'Community Auditorium',
    stageType: 'Proscenium',
    status: 'Draft',
    costumeNotes: '',
    musicAndCueNotes: '',
    additionalNotes: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (initialPlan) {
      setForm({
        title: initialPlan.title || '',
        description: initialPlan.description || '',
        performanceType: initialPlan.performanceType || 'Folk Dance',
        folkFormId: initialPlan.folkForm?._id || initialPlan.folkForm || '',
        folkFormName: initialPlan.folkFormName || '',
        performerGroup: initialPlan.performerGroup || '',
        eventDate: initialPlan.eventDate || '',
        eventTime: initialPlan.eventTime || '',
        venue: initialPlan.venue || '',
        stageType: initialPlan.stageType || 'Proscenium',
        status: initialPlan.status || 'Draft',
        costumeNotes: initialPlan.costumeNotes || '',
        musicAndCueNotes: initialPlan.musicAndCueNotes || '',
        additionalNotes: initialPlan.additionalNotes || '',
      });
    } else {
      const selected = folkForms.find((f) => f._id === defaultFolkFormId);
      setForm({
        title: selected ? `${selected.title} Stage Showcase` : '',
        description: '',
        performanceType: selected?.category || 'Folk Dance',
        folkFormId: defaultFolkFormId || (folkForms[0]?._id || ''),
        folkFormName: selected ? selected.title : folkForms[0]?.title || '',
        performerGroup: 'Learner Ensemble',
        eventDate: '',
        eventTime: '18:00',
        venue: 'Community Auditorium',
        stageType: 'Proscenium',
        status: 'Draft',
        costumeNotes: '',
        musicAndCueNotes: '',
        additionalNotes: '',
      });
    }
    setError('');
  }, [initialPlan, defaultFolkFormId, folkForms, isOpen]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    if (name === 'folkFormId') {
      const chosen = folkForms.find((f) => f._id === value);
      setForm((prev) => ({
        ...prev,
        folkFormId: value,
        folkFormName: chosen ? chosen.title : prev.folkFormName,
        performanceType: chosen ? chosen.category : prev.performanceType,
      }));
      return;
    }
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');
    try {
      await onSubmit(form);
      onClose();
    } catch (err) {
      setError(err.message || 'Could not save performance plan');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={initialPlan ? 'Edit Performance Plan' : 'Create Performance Plan'}
      subtitle={
        initialPlan
          ? 'Update description, venue, date, time, or production notes.'
          : 'Auto-generates a tailored rehearsal checklist when linked to a folk form.'
      }
      size="lg"
    >
      <form className="form-grid" onSubmit={handleSubmit}>
        {error && (
          <div className="form-field form-field--full error-banner" role="alert">
            {error}
          </div>
        )}

        <label className="form-field form-field--full">
          <span className="form-label">Performance Title *</span>
          <input
            className="form-input"
            name="title"
            value={form.title}
            onChange={handleChange}
            placeholder="e.g. Cultural Night — Karagattam Ensemble"
            required
          />
        </label>

        <label className="form-field form-field--full">
          <span className="form-label">Description</span>
          <textarea
            className="form-textarea"
            name="description"
            rows={2}
            value={form.description}
            onChange={handleChange}
            placeholder="Brief overview of the performance program, theme, and audience..."
          />
        </label>

        {!initialPlan && folkForms.length > 0 && (
          <label className="form-field">
            <span className="form-label">Folk Tradition *</span>
            <select
              className="form-select"
              name="folkFormId"
              value={form.folkFormId}
              onChange={handleChange}
            >
              {folkForms.map((item) => (
                <option key={item._id} value={item._id}>
                  {item.title} ({item.originPlace})
                </option>
              ))}
            </select>
          </label>
        )}

        <label className="form-field">
          <span className="form-label">Performance Type</span>
          <select
            className="form-select"
            name="performanceType"
            value={form.performanceType}
            onChange={handleChange}
          >
            {PERFORMANCE_TYPES.map((pt) => (
              <option key={pt} value={pt}>
                {pt}
              </option>
            ))}
          </select>
        </label>

        <label className="form-field">
          <span className="form-label">Performer Group</span>
          <input
            className="form-input"
            name="performerGroup"
            value={form.performerGroup}
            onChange={handleChange}
            placeholder="e.g. 10-Member Learner Group"
          />
        </label>

        <label className="form-field">
          <span className="form-label">Venue</span>
          <input
            className="form-input"
            name="venue"
            value={form.venue}
            onChange={handleChange}
            placeholder="Auditorium or Courtyard"
          />
        </label>

        <label className="form-field">
          <span className="form-label">Event Date</span>
          <input
            type="date"
            className="form-input"
            name="eventDate"
            value={form.eventDate}
            onChange={handleChange}
          />
        </label>

        <label className="form-field">
          <span className="form-label">Event Time</span>
          <input
            type="time"
            className="form-input"
            name="eventTime"
            value={form.eventTime}
            onChange={handleChange}
          />
        </label>

        <label className="form-field">
          <span className="form-label">Stage Layout</span>
          <select
            className="form-select"
            name="stageType"
            value={form.stageType}
            onChange={handleChange}
          >
            {STAGE_TYPES.map((type) => (
              <option key={type} value={type}>
                {type}
              </option>
            ))}
          </select>
        </label>

        <label className="form-field">
          <span className="form-label">Readiness Status</span>
          <select className="form-select" name="status" value={form.status} onChange={handleChange}>
            {STATUSES.map((status) => (
              <option key={status} value={status}>
                {status}
              </option>
            ))}
          </select>
        </label>

        <label className="form-field form-field--full">
          <span className="form-label">Costume &amp; Prop Notes</span>
          <textarea
            className="form-textarea"
            name="costumeNotes"
            value={form.costumeNotes}
            onChange={handleChange}
            placeholder="Sizing, prop quantities, and quick-change reminders..."
          />
        </label>

        <label className="form-field form-field--full">
          <span className="form-label">Music &amp; Lighting Cue Notes</span>
          <textarea
            className="form-textarea"
            name="musicAndCueNotes"
            value={form.musicAndCueNotes}
            onChange={handleChange}
            placeholder="Opening beat cue, tempo shifts, stage wash colors..."
          />
        </label>

        <label className="form-field form-field--full">
          <span className="form-label">Additional Details</span>
          <textarea
            className="form-textarea"
            name="additionalNotes"
            rows={2}
            value={form.additionalNotes}
            onChange={handleChange}
            placeholder="Green-room logistics, hospitality, or transport reminders..."
          />
        </label>

        <div className="form-field form-field--full form-actions">
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" disabled={submitting}>
            {submitting ? 'Saving...' : initialPlan ? 'Update Plan' : 'Create Plan'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
