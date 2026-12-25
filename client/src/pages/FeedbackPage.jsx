import { useState } from 'react';
import { MessageSquareHeart, Send, Star } from 'lucide-react';
import { feedbackService } from '../services/feedbackService';
import { useAuth } from '../context/AuthContext';
import { Card } from '../components/common/Card';
import { Button } from '../components/common/Button';

export function FeedbackPage({ showToast }) {
  const { user } = useAuth();
  const [form, setForm] = useState({
    name: user?.name || '',
    email: user?.email || '',
    category: 'Cultural Suggestion',
    rating: 5,
    message: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await feedbackService.submit(form);
      setSubmitted(true);
      setForm((p) => ({ ...p, message: '' }));
      if (showToast) showToast('Feedback sent to the Stageva team!', 'success');
    } catch (err) {
      setError(err.message || 'Could not submit feedback.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="container page-section stack-lg" style={{ maxWidth: 720 }}>
      <div className="page-header" style={{ marginBottom: 0 }}>
        <div>
          <span className="page-eyebrow">
            <MessageSquareHeart size={14} /> Community Voice
          </span>
          <h1 className="page-title">Feedback &amp; Cultural Suggestions</h1>
          <p className="page-subtitle">
            Suggest additional Indian folk traditions, report stagecraft inaccuracies, or share
            ideas for improving Stageva.
          </p>
        </div>
      </div>

      <Card accentColor="#b8432b">
        <div style={{ padding: 26 }}>
          <form className="stack-md" onSubmit={handleSubmit}>
            {error ? <div className="error-banner">{error}</div> : null}
            {submitted ? (
              <div
                style={{
                  padding: '12px 14px',
                  borderRadius: 10,
                  background: 'var(--success-soft)',
                  color: 'var(--success)',
                  fontWeight: 600,
                }}
              >
                Thank you! Your feedback has been recorded and will be reviewed by our admin team.
              </div>
            ) : null}

            <div className="form-grid">
              <label className="form-field">
                <span className="form-label">Your Name *</span>
                <input
                  className="form-input"
                  required
                  value={form.name}
                  onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                />
              </label>

              <label className="form-field">
                <span className="form-label">Email Address *</span>
                <input
                  type="email"
                  className="form-input"
                  required
                  value={form.email}
                  onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
                />
              </label>

              <label className="form-field">
                <span className="form-label">Category</span>
                <select
                  className="form-select"
                  value={form.category}
                  onChange={(e) => setForm((p) => ({ ...p, category: e.target.value }))}
                >
                  <option value="Cultural Suggestion">Cultural Suggestion</option>
                  <option value="Feature Request">Feature Request</option>
                  <option value="Bug Report">Bug Report</option>
                  <option value="General">General</option>
                </select>
              </label>

              <label className="form-field">
                <span className="form-label">Experience Rating</span>
                <div style={{ display: 'flex', gap: 6, paddingTop: 6 }}>
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setForm((p) => ({ ...p, rating: star }))}
                      style={{
                        background: 'transparent',
                        border: 'none',
                        cursor: 'pointer',
                        color: star <= form.rating ? '#d18a22' : 'var(--border-strong)',
                      }}
                      aria-label={`Rate ${star} stars`}
                    >
                      <Star size={22} fill={star <= form.rating ? '#d18a22' : 'none'} />
                    </button>
                  ))}
                </div>
              </label>
            </div>

            <label className="form-field">
              <span className="form-label">Message *</span>
              <textarea
                className="form-textarea"
                rows={4}
                required
                placeholder="Share folk tradition details, rehearsal workflow requests, or bug notes..."
                value={form.message}
                onChange={(e) => setForm((p) => ({ ...p, message: e.target.value }))}
              />
            </label>

            <Button type="submit" variant="primary" size="lg" disabled={submitting}>
              <Send size={16} />
              <span>{submitting ? 'Submitting...' : 'Submit Feedback'}</span>
            </Button>
          </form>
        </div>
      </Card>
    </div>
  );
}
