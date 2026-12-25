import { useState } from 'react';
import { Calendar, Clock, Plus, Trash2 } from 'lucide-react';
import { Button } from '../common/Button';
import './RehearsalScheduleSection.css';

export function RehearsalScheduleSection({ rehearsals = [], onAdd, onRemove }) {
  const [sessionDate, setSessionDate] = useState('');
  const [focusArea, setFocusArea] = useState('');
  const [durationMinutes, setDurationMinutes] = useState(60);
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!sessionDate || !focusArea.trim()) return;
    setSubmitting(true);
    try {
      await onAdd({
        sessionDate,
        focusArea: focusArea.trim(),
        durationMinutes: Number(durationMinutes) || 60,
        notes: notes.trim(),
      });
      setSessionDate('');
      setFocusArea('');
      setDurationMinutes(60);
      setNotes('');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="workspace-panel">
      <div className="workspace-panel__header">
        <div>
          <h3>Rehearsal Schedule</h3>
          <p>Log upcoming practice sessions, focus goals, and coach notes.</p>
        </div>
      </div>

      <form className="rehearsal-form" onSubmit={handleSubmit}>
        <input
          type="date"
          className="form-input"
          value={sessionDate}
          onChange={(e) => setSessionDate(e.target.value)}
          aria-label="Rehearsal date"
          required
        />
        <input
          type="text"
          className="form-input"
          value={focusArea}
          onChange={(e) => setFocusArea(e.target.value)}
          placeholder="Focus area (e.g. Tempo shift & circle spacing)"
          required
        />
        <input
          type="number"
          min="15"
          max="360"
          className="form-input"
          value={durationMinutes}
          onChange={(e) => setDurationMinutes(e.target.value)}
          aria-label="Duration in minutes"
        />
        <input
          type="text"
          className="form-input rehearsal-form__notes"
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Optional rehearsal notes..."
        />
        <Button type="submit" disabled={submitting || !sessionDate || !focusArea.trim()}>
          <Plus size={16} />
          <span>Schedule</span>
        </Button>
      </form>

      {rehearsals.length === 0 ? (
        <p className="workspace-empty">
          No rehearsal sessions scheduled yet. Add your next practice block above.
        </p>
      ) : (
        <div className="rehearsal-list">
          {rehearsals.map((session) => (
            <div key={session._id} className="rehearsal-item">
              <div className="rehearsal-item__main">
                <div className="rehearsal-item__meta">
                  <span>
                    <Calendar size={14} aria-hidden="true" /> {session.sessionDate}
                  </span>
                  <span>
                    <Clock size={14} aria-hidden="true" /> {session.durationMinutes} mins
                  </span>
                </div>
                <div className="rehearsal-item__focus">{session.focusArea}</div>
                {session.notes && <p className="rehearsal-item__notes">{session.notes}</p>}
              </div>

              <button
                type="button"
                className="checklist-item__delete"
                onClick={() => onRemove(session._id)}
                aria-label={`Remove rehearsal on ${session.sessionDate}`}
              >
                <Trash2 size={15} />
              </button>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
