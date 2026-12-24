import { useEffect, useState } from 'react';
import Modal from '../common/Modal';
import Button from '../common/Button';

export default function CreatePlanModal({
  isOpen,
  onClose,
  onSubmit,
  folkForms = [],
  preselectedForm = null,
}) {
  const [title, setTitle] = useState('');
  const [folkFormId, setFolkFormId] = useState('');
  const [folkFormTitle, setFolkFormTitle] = useState('');
  const [performerGroup, setPerformerGroup] = useState('Community Folk Ensemble');
  const [eventDate, setEventDate] = useState('');
  const [venue, setVenue] = useState('Cultural Auditorium');
  const [stageType, setStageType] = useState('Proscenium');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (preselectedForm) {
      setFolkFormId(preselectedForm._id);
      setFolkFormTitle(preselectedForm.title);
      setTitle(`${preselectedForm.title} Stage Production`);
    } else if (folkForms.length > 0 && !folkFormId) {
      setFolkFormId(folkForms[0]._id);
      setFolkFormTitle(folkForms[0].title);
    }
  }, [preselectedForm, folkForms, isOpen]);

  function handleFormSelect(selectedId) {
    setFolkFormId(selectedId);
    const match = folkForms.find((item) => item._id === selectedId);
    if (match) {
      setFolkFormTitle(match.title);
    }
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      await onSubmit({
        title: title.trim(),
        folkForm: folkFormId || null,
        folkFormTitle: folkFormTitle.trim() || 'Traditional Folk Ensemble',
        performerGroup: performerGroup.trim(),
        eventDate,
        venue: venue.trim(),
        stageType,
      });
      setTitle('');
      onClose();
    } catch (err) {
      setError(err.message || 'Could not create performance plan.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Create Performance Plan">
      <form className="stack-md" onSubmit={handleSubmit}>
        {error ? <div className="alert-error">{error}</div> : null}

        <div className="field">
          <label className="field-label" htmlFor="plan-title">
            Production / Event Title *
          </label>
          <input
            id="plan-title"
            className="input"
            required
            placeholder="e.g. Autumn Folk Showcase — Bihu Suite"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />
        </div>

        <div className="grid-2">
          <div className="field">
            <label className="field-label" htmlFor="plan-form">
              Linked Folk Tradition
            </label>
            <select
              id="plan-form"
              className="select"
              value={folkFormId}
              onChange={(e) => handleFormSelect(e.target.value)}
            >
              {folkForms.map((item) => (
                <option key={item._id} value={item._id}>
                  {item.title} ({item.region})
                </option>
              ))}
              <option value="">Custom / Other Folk Form</option>
            </select>
          </div>

          {!folkFormId ? (
            <div className="field">
              <label className="field-label" htmlFor="plan-custom-form">
                Custom Folk Form Name *
              </label>
              <input
                id="plan-custom-form"
                className="input"
                required
                value={folkFormTitle}
                onChange={(e) => setFolkFormTitle(e.target.value)}
              />
            </div>
          ) : (
            <div className="field">
              <label className="field-label" htmlFor="plan-stage-type">
                Stage Type
              </label>
              <select
                id="plan-stage-type"
                className="select"
                value={stageType}
                onChange={(e) => setStageType(e.target.value)}
              >
                <option value="Proscenium">Proscenium</option>
                <option value="Open Courtyard">Open Courtyard</option>
                <option value="Street / Processional">Street / Processional</option>
                <option value="Black Box Studio">Black Box Studio</option>
                <option value="Amphitheatre">Amphitheatre</option>
              </select>
            </div>
          )}
        </div>

        <div className="grid-2">
          <div className="field">
            <label className="field-label" htmlFor="plan-group">
              Performer Group / Troupe
            </label>
            <input
              id="plan-group"
              className="input"
              value={performerGroup}
              onChange={(e) => setPerformerGroup(e.target.value)}
            />
          </div>

          <div className="field">
            <label className="field-label" htmlFor="plan-date">
              Target Stage Date
            </label>
            <input
              id="plan-date"
              className="input"
              type="date"
              value={eventDate}
              onChange={(e) => setEventDate(e.target.value)}
            />
          </div>
        </div>

        <div className="field">
          <label className="field-label" htmlFor="plan-venue">
            Venue
          </label>
          <input
            id="plan-venue"
            className="input"
            value={venue}
            onChange={(e) => setVenue(e.target.value)}
          />
        </div>

        <p className="muted-text" style={{ marginBottom: 0 }}>
          Stageva automatically generates a starter checklist tailored to the selected folk form’s
          instruments, costumes, and stage formation.
        </p>

        <div className="row-wrap" style={{ justifyContent: 'flex-end' }}>
          <Button variant="outlined" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" variant="filled" disabled={submitting}>
            {submitting ? 'Creating...' : 'Create Plan'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
