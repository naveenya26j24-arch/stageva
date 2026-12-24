import { useState } from 'react';
import Modal from '../common/Modal';
import Button from '../common/Button';

const initialState = {
  title: '',
  region: '',
  originPlace: '',
  category: 'Dance',
  difficulty: 'Intermediate',
  summary: '',
  originHistory: '',
  instrumentsText: '',
  costumesText: '',
  stageFormation: '',
  estimatedPrepWeeks: 4,
  ensembleSize: '6–12 performers',
};

export default function AddFolkFormModal({ isOpen, onClose, onSubmit }) {
  const [formState, setFormState] = useState(initialState);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  function updateField(field, value) {
    setFormState((prev) => ({ ...prev, [field]: value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      const payload = {
        title: formState.title.trim(),
        region: formState.region.trim(),
        originPlace: formState.originPlace.trim(),
        category: formState.category,
        difficulty: formState.difficulty,
        summary: formState.summary.trim(),
        originHistory: formState.originHistory.trim(),
        instruments: formState.instrumentsText
          .split(',')
          .map((item) => item.trim())
          .filter(Boolean),
        costumesAndProps: formState.costumesText
          .split(',')
          .map((item) => item.trim())
          .filter(Boolean),
        stageFormation:
          formState.stageFormation.trim() ||
          'Semi-circular or processional ensemble arrangement.',
        estimatedPrepWeeks: Number(formState.estimatedPrepWeeks) || 4,
        ensembleSize: formState.ensembleSize.trim() || '6–12 performers',
      };

      await onSubmit(payload);
      setFormState(initialState);
      onClose();
    } catch (err) {
      setError(err.message || 'Unable to add folk performance form.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Contribute a Folk Performance Form">
      <form className="stack-md" onSubmit={handleSubmit}>
        {error ? <div className="alert-error">{error}</div> : null}

        <div className="grid-2">
          <div className="field">
            <label className="field-label" htmlFor="new-form-title">
              Performance Name *
            </label>
            <input
              id="new-form-title"
              className="input"
              required
              placeholder="e.g. Karakattam"
              value={formState.title}
              onChange={(e) => updateField('title', e.target.value)}
            />
          </div>

          <div className="field">
            <label className="field-label" htmlFor="new-form-region">
              Region *
            </label>
            <input
              id="new-form-region"
              className="input"
              required
              placeholder="e.g. South India"
              value={formState.region}
              onChange={(e) => updateField('region', e.target.value)}
            />
          </div>
        </div>

        <div className="grid-2">
          <div className="field">
            <label className="field-label" htmlFor="new-form-origin">
              Origin Place *
            </label>
            <input
              id="new-form-origin"
              className="input"
              required
              placeholder="e.g. Thanjavur, Tamil Nadu"
              value={formState.originPlace}
              onChange={(e) => updateField('originPlace', e.target.value)}
            />
          </div>

          <div className="field">
            <label className="field-label" htmlFor="new-form-category">
              Category
            </label>
            <select
              id="new-form-category"
              className="select"
              value={formState.category}
              onChange={(e) => updateField('category', e.target.value)}
            >
              <option value="Dance">Dance</option>
              <option value="Music & Storytelling">Music &amp; Storytelling</option>
              <option value="Theatre & Mask">Theatre &amp; Mask</option>
              <option value="Percussion Ensemble">Percussion Ensemble</option>
              <option value="Ritual & Processional">Ritual &amp; Processional</option>
            </select>
          </div>
        </div>

        <div className="grid-2">
          <div className="field">
            <label className="field-label" htmlFor="new-form-difficulty">
              Difficulty
            </label>
            <select
              id="new-form-difficulty"
              className="select"
              value={formState.difficulty}
              onChange={(e) => updateField('difficulty', e.target.value)}
            >
              <option value="Beginner">Beginner</option>
              <option value="Intermediate">Intermediate</option>
              <option value="Advanced">Advanced</option>
            </select>
          </div>

          <div className="field">
            <label className="field-label" htmlFor="new-form-weeks">
              Estimated Prep Weeks
            </label>
            <input
              id="new-form-weeks"
              className="input"
              type="number"
              min="1"
              max="52"
              value={formState.estimatedPrepWeeks}
              onChange={(e) => updateField('estimatedPrepWeeks', e.target.value)}
            />
          </div>
        </div>

        <div className="field">
          <label className="field-label" htmlFor="new-form-summary">
            Short Summary *
          </label>
          <textarea
            id="new-form-summary"
            className="textarea"
            rows={2}
            required
            placeholder="Brief overview for learners exploring this tradition..."
            value={formState.summary}
            onChange={(e) => updateField('summary', e.target.value)}
          />
        </div>

        <div className="field">
          <label className="field-label" htmlFor="new-form-history">
            Origin &amp; History *
          </label>
          <textarea
            id="new-form-history"
            className="textarea"
            rows={3}
            required
            placeholder="Historical context, festival roots, and storytelling background..."
            value={formState.originHistory}
            onChange={(e) => updateField('originHistory', e.target.value)}
          />
        </div>

        <div className="grid-2">
          <div className="field">
            <label className="field-label" htmlFor="new-form-instruments">
              Instruments (comma-separated)
            </label>
            <input
              id="new-form-instruments"
              className="input"
              placeholder="Nadaswaram, Thavil, Pambai"
              value={formState.instrumentsText}
              onChange={(e) => updateField('instrumentsText', e.target.value)}
            />
          </div>

          <div className="field">
            <label className="field-label" htmlFor="new-form-costumes">
              Costumes &amp; Props (comma-separated)
            </label>
            <input
              id="new-form-costumes"
              className="input"
              placeholder="Decorated brass pot, ankle bells"
              value={formState.costumesText}
              onChange={(e) => updateField('costumesText', e.target.value)}
            />
          </div>
        </div>

        <div className="field">
          <label className="field-label" htmlFor="new-form-formation">
            Stage Formation Notes
          </label>
          <input
            id="new-form-formation"
            className="input"
            placeholder="e.g. Processional entry opening into central balance circle"
            value={formState.stageFormation}
            onChange={(e) => updateField('stageFormation', e.target.value)}
          />
        </div>

        <div className="row-wrap" style={{ justifyContent: 'flex-end', marginTop: '0.5rem' }}>
          <Button variant="outlined" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" variant="filled" disabled={submitting}>
            {submitting ? 'Saving...' : 'Add to Library'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
