import { useState } from 'react';
import { Modal } from '../common/Modal';
import { Button } from '../common/Button';

const INITIAL_STATE = {
  title: '',
  region: 'South Asia',
  originPlace: '',
  category: 'Folk Dance',
  difficulty: 'Beginner',
  estimatedPrepWeeks: 4,
  idealGroupSize: '6-12 performers',
  summary: '',
  originHistory: '',
  instruments: '',
  costumesAndProps: '',
  rhythmAndTempo: '',
  stageFormation: '',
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

export function ContributeFolkModal({ isOpen, onClose, onSubmit }) {
  const [form, setForm] = useState(INITIAL_STATE);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');
    try {
      await onSubmit(form);
      setForm(INITIAL_STATE);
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
      title="Document a Folk Tradition"
      subtitle="Add structured folk performance knowledge so learners can study and plan it."
      size="lg"
    >
      <form className="form-grid" onSubmit={handleSubmit}>
        {error && (
          <div className="form-field form-field--full error-banner" role="alert">
            {error}
          </div>
        )}

        <label className="form-field">
          <span className="form-label">Form Name *</span>
          <input
            className="form-input"
            name="title"
            value={form.title}
            onChange={handleChange}
            placeholder="e.g. Lavani"
            required
          />
        </label>

        <label className="form-field">
          <span className="form-label">Origin Place *</span>
          <input
            className="form-input"
            name="originPlace"
            value={form.originPlace}
            onChange={handleChange}
            placeholder="e.g. Maharashtra, India"
            required
          />
        </label>

        <label className="form-field">
          <span className="form-label">Region</span>
          <select className="form-select" name="region" value={form.region} onChange={handleChange}>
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
            value={form.category}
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
          <span className="form-label">Learner Difficulty</span>
          <select
            className="form-select"
            name="difficulty"
            value={form.difficulty}
            onChange={handleChange}
          >
            <option value="Beginner">Beginner</option>
            <option value="Intermediate">Intermediate</option>
            <option value="Advanced">Advanced</option>
          </select>
        </label>

        <label className="form-field">
          <span className="form-label">Estimated Prep Weeks</span>
          <input
            type="number"
            min="1"
            max="52"
            className="form-input"
            name="estimatedPrepWeeks"
            value={form.estimatedPrepWeeks}
            onChange={handleChange}
          />
        </label>

        <label className="form-field form-field--full">
          <span className="form-label">Short Overview *</span>
          <textarea
            className="form-textarea"
            name="summary"
            value={form.summary}
            onChange={handleChange}
            placeholder="Describe the rhythm, movement style, and stage feel..."
            required
          />
        </label>

        <label className="form-field">
          <span className="form-label">Instruments (comma-separated)</span>
          <input
            className="form-input"
            name="instruments"
            value={form.instruments}
            onChange={handleChange}
            placeholder="Dholki, Harmonium, Ghungroo"
          />
        </label>

        <label className="form-field">
          <span className="form-label">Costumes &amp; Props (comma-separated)</span>
          <input
            className="form-input"
            name="costumesAndProps"
            value={form.costumesAndProps}
            onChange={handleChange}
            placeholder="Nauvari saree, Brass ghungroo"
          />
        </label>

        <label className="form-field form-field--full">
          <span className="form-label">Stage Formation &amp; Rhythm Notes</span>
          <input
            className="form-input"
            name="stageFormation"
            value={form.stageFormation}
            onChange={handleChange}
            placeholder="Center solo focus with flanking rhythmic chorus..."
          />
        </label>

        <div className="form-field form-field--full form-actions">
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" disabled={submitting}>
            {submitting ? 'Saving...' : 'Save Folk Form'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
