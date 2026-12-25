import { useState } from 'react';
import { Modal } from '../common/Modal';
import { Button } from '../common/Button';

const INITIAL_STATE = {
  title: '',
  region: 'South Asia',
  originPlace: '',
  category: 'Folk Dance',
  difficulty: 'Beginner',
  summary: '',
  originHistory: '',
  culturalSignificance: '',
  instruments: '',
  costumesAndProps: '',
  rhythmAndTempo: '',
  stageFormation: '',
  rehearsalTips: '',
  estimatedPrepWeeks: 4,
  idealGroupSize: '4-12 performers',
};

const REGIONS = [
  'South Asia',
  'East Asia',
  'Europe',
  'Latin America',
  'Africa',
  'Middle East',
  'North America',
];

const CATEGORIES = [
  'Folk Dance',
  'Folk Music',
  'Folk Theatre',
  'Ritual & Narrative',
  'Percussion Ensemble',
];

export function CreateFolkFormModal({ isOpen, onClose, onCreate }) {
  const [formState, setFormState] = useState(INITIAL_STATE);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormState((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');
    try {
      await onCreate({
        ...formState,
        estimatedPrepWeeks: Number(formState.estimatedPrepWeeks) || 4,
      });
      setFormState(INITIAL_STATE);
      onClose();
    } catch (err) {
      setError(err.message || 'Unable to save folk form');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Contribute Folk Performance Tradition"
      subtitle="Document a regional tradition so learners can explore and plan with it."
      size="lg"
    >
      <form className="form-grid" onSubmit={handleSubmit}>
        {error && (
          <div className="error-banner form-field--full" role="alert">
            {error}
          </div>
        )}

        <label className="form-field">
          <span className="form-label">Tradition Title *</span>
          <input
            className="form-input"
            name="title"
            value={formState.title}
            onChange={handleChange}
            placeholder="e.g., Lavani"
            required
          />
        </label>

        <label className="form-field">
          <span className="form-label">Origin Place *</span>
          <input
            className="form-input"
            name="originPlace"
            value={formState.originPlace}
            onChange={handleChange}
            placeholder="e.g., Maharashtra, India"
            required
          />
        </label>

        <label className="form-field">
          <span className="form-label">Region</span>
          <select
            className="form-select"
            name="region"
            value={formState.region}
            onChange={handleChange}
          >
            {REGIONS.map((region) => (
              <option key={region} value={region}>
                {region}
              </option>
            ))}
          </select>
        </label>

        <label className="form-field">
          <span className="form-label">Category</span>
          <select
            className="form-select"
            name="category"
            value={formState.category}
            onChange={handleChange}
          >
            {CATEGORIES.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>
        </label>

        <label className="form-field">
          <span className="form-label">Learner Level</span>
          <select
            className="form-select"
            name="difficulty"
            value={formState.difficulty}
            onChange={handleChange}
          >
            <option value="Beginner">Beginner</option>
            <option value="Intermediate">Intermediate</option>
            <option value="Advanced">Advanced</option>
          </select>
        </label>

        <label className="form-field">
          <span className="form-label">Estimated Prep (Weeks)</span>
          <input
            type="number"
            min="1"
            max="52"
            className="form-input"
            name="estimatedPrepWeeks"
            value={formState.estimatedPrepWeeks}
            onChange={handleChange}
          />
        </label>

        <label className="form-field form-field--full">
          <span className="form-label">Summary *</span>
          <textarea
            className="form-textarea"
            name="summary"
            value={formState.summary}
            onChange={handleChange}
            placeholder="Brief overview of what makes this folk performance unique..."
            required
          />
        </label>

        <label className="form-field form-field--full">
          <span className="form-label">Origin &amp; History</span>
          <textarea
            className="form-textarea"
            name="originHistory"
            value={formState.originHistory}
            onChange={handleChange}
            placeholder="Historical context and community roots..."
          />
        </label>

        <label className="form-field">
          <span className="form-label">Instruments (comma-separated)</span>
          <input
            className="form-input"
            name="instruments"
            value={formState.instruments}
            onChange={handleChange}
            placeholder="Dholki, Harmonium, Manjira"
          />
        </label>

        <label className="form-field">
          <span className="form-label">Costumes &amp; Props (comma-separated)</span>
          <input
            className="form-input"
            name="costumesAndProps"
            value={formState.costumesAndProps}
            onChange={handleChange}
            placeholder="Nauvari saree, Ghungroo"
          />
        </label>

        <label className="form-field">
          <span className="form-label">Rhythm &amp; Tempo</span>
          <input
            className="form-input"
            name="rhythmAndTempo"
            value={formState.rhythmAndTempo}
            onChange={handleChange}
            placeholder="e.g., Brisk 6/8 or 8-beat folk cycle"
          />
        </label>

        <label className="form-field">
          <span className="form-label">Ideal Group Size</span>
          <input
            className="form-input"
            name="idealGroupSize"
            value={formState.idealGroupSize}
            onChange={handleChange}
            placeholder="e.g., 4-10 performers"
          />
        </label>

        <label className="form-field form-field--full">
          <span className="form-label">Stage Formation Notes</span>
          <input
            className="form-input"
            name="stageFormation"
            value={formState.stageFormation}
            onChange={handleChange}
            placeholder="e.g., Semicircle with downstage solo spotlight"
          />
        </label>

        <label className="form-field form-field--full">
          <span className="form-label">Rehearsal Tips (comma-separated)</span>
          <input
            className="form-input"
            name="rehearsalTips"
            value={formState.rehearsalTips}
            onChange={handleChange}
            placeholder="Practice tempo shifts slowly, Mark stage spacing"
          />
        </label>

        <div className="form-actions form-field--full">
          <Button variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" disabled={submitting}>
            {submitting ? 'Saving...' : 'Save Folk Tradition'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
