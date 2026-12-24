import { useState } from 'react';
import Modal from '../common/Modal';
import Button from '../common/Button';

export default function AddGuideModal({ isOpen, onClose, onSubmit }) {
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('Stagecraft');
  const [readTimeMinutes, setReadTimeMinutes] = useState(4);
  const [summary, setSummary] = useState('');
  const [keyPointsText, setKeyPointsText] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    setSaving(true);

    try {
      await onSubmit({
        title: title.trim(),
        category,
        readTimeMinutes: Number(readTimeMinutes) || 4,
        summary: summary.trim(),
        keyPoints: keyPointsText
          .split('\n')
          .map((line) => line.trim())
          .filter(Boolean),
      });
      setTitle('');
      setSummary('');
      setKeyPointsText('');
      onClose();
    } catch (err) {
      setError(err.message || 'Unable to save stage guide.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Add Stagecraft Guide">
      <form className="stack-md" onSubmit={handleSubmit}>
        {error ? <div className="alert-error">{error}</div> : null}

        <div className="field">
          <label className="field-label" htmlFor="guide-title">
            Guide Title *
          </label>
          <input
            id="guide-title"
            className="input"
            required
            placeholder="e.g. Outdoor Torch & Safe Lighting Substitutes"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />
        </div>

        <div className="grid-2">
          <div className="field">
            <label className="field-label" htmlFor="guide-category">
              Category
            </label>
            <select
              id="guide-category"
              className="select"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
            >
              <option value="Stagecraft">Stagecraft</option>
              <option value="Costume & Props">Costume &amp; Props</option>
              <option value="Rhythm & Acoustics">Rhythm &amp; Acoustics</option>
              <option value="Warm-Up & Injury Care">Warm-Up &amp; Injury Care</option>
              <option value="Glossary">Glossary</option>
            </select>
          </div>

          <div className="field">
            <label className="field-label" htmlFor="guide-time">
              Read Time (minutes)
            </label>
            <input
              id="guide-time"
              className="input"
              type="number"
              min="1"
              max="60"
              value={readTimeMinutes}
              onChange={(e) => setReadTimeMinutes(e.target.value)}
            />
          </div>
        </div>

        <div className="field">
          <label className="field-label" htmlFor="guide-summary">
            Summary *
          </label>
          <textarea
            id="guide-summary"
            className="textarea"
            rows={2}
            required
            value={summary}
            onChange={(e) => setSummary(e.target.value)}
          />
        </div>

        <div className="field">
          <label className="field-label" htmlFor="guide-points">
            Key Practical Points (one per line)
          </label>
          <textarea
            id="guide-points"
            className="textarea"
            rows={4}
            placeholder="Keep pathways clear for processional entries&#10;Use warm-amber LED lanterns indoors"
            value={keyPointsText}
            onChange={(e) => setKeyPointsText(e.target.value)}
          />
        </div>

        <div className="row-wrap" style={{ justifyContent: 'flex-end' }}>
          <Button variant="outlined" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" variant="filled" disabled={saving}>
            {saving ? 'Saving...' : 'Save Guide'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
