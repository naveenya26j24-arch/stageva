import { useState } from 'react';
import { Calendar, Clock, Plus, Trash2 } from 'lucide-react';
import Badge from '../common/Badge';
import Button from '../common/Button';
import Card from '../common/Card';

export default function RehearsalSection({
  sessions = [],
  onAddSession,
  onRemoveSession,
}) {
  const [sessionDate, setSessionDate] = useState('');
  const [focus, setFocus] = useState('');
  const [durationMinutes, setDurationMinutes] = useState(90);
  const [notes, setNotes] = useState('');
  const [saving, setSaving] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    if (!sessionDate || !focus.trim()) return;
    setSaving(true);
    try {
      await onAddSession({
        sessionDate,
        focus: focus.trim(),
        durationMinutes: Number(durationMinutes) || 90,
        notes: notes.trim(),
      });
      setSessionDate('');
      setFocus('');
      setNotes('');
    } finally {
      setSaving(false);
    }
  }

  return (
    <Card as="section" variant="elevated">
      <div className="card-body stack-md">
        <div>
          <h3 style={{ marginBottom: '0.15rem' }}>Rehearsal Schedule &amp; Log</h3>
          <p className="muted-text" style={{ marginBottom: 0 }}>
            Plan upcoming ensemble runs and capture transition notes.
          </p>
        </div>

        <form className="surface-warm stack-sm" onSubmit={handleSubmit}>
          <div className="grid-3">
            <div className="field">
              <label className="field-label" htmlFor="reh-date">
                Date *
              </label>
              <input
                id="reh-date"
                className="input"
                type="date"
                required
                value={sessionDate}
                onChange={(e) => setSessionDate(e.target.value)}
              />
            </div>

            <div className="field">
              <label className="field-label" htmlFor="reh-focus">
                Session Focus *
              </label>
              <input
                id="reh-focus"
                className="input"
                required
                placeholder="e.g. Circle transitions & vocal cues"
                value={focus}
                onChange={(e) => setFocus(e.target.value)}
              />
            </div>

            <div className="field">
              <label className="field-label" htmlFor="reh-duration">
                Duration (mins)
              </label>
              <input
                id="reh-duration"
                className="input"
                type="number"
                min="15"
                max="480"
                value={durationMinutes}
                onChange={(e) => setDurationMinutes(e.target.value)}
              />
            </div>
          </div>

          <div className="row-wrap">
            <input
              className="input"
              style={{ flex: '1 1 240px' }}
              placeholder="Optional notes (spacing reminders, prop checks)..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
            />
            <Button type="submit" variant="filled" disabled={saving}>
              <Plus size={16} />
              <span>{saving ? 'Scheduling...' : 'Log Session'}</span>
            </Button>
          </div>
        </form>

        <div className="stack-sm">
          {sessions.length === 0 ? (
            <p className="muted-text">No rehearsal sessions logged yet.</p>
          ) : (
            sessions.map((session) => (
              <div key={session._id} className="checklist-row">
                <div className="stack-sm" style={{ gap: '0.25rem' }}>
                  <div className="row-wrap">
                    <strong>{session.focus}</strong>
                    <Badge variant="info">
                      <Calendar size={12} /> {session.sessionDate}
                    </Badge>
                    <Badge variant="outline">
                      <Clock size={12} /> {session.durationMinutes} min
                    </Badge>
                  </div>
                  {session.notes ? (
                    <p className="muted-text" style={{ marginBottom: 0 }}>
                      {session.notes}
                    </p>
                  ) : null}
                </div>

                <Button
                  variant="text"
                  size="sm"
                  iconOnly
                  onClick={() => onRemoveSession(session._id)}
                  aria-label="Delete rehearsal session"
                >
                  <Trash2 size={15} />
                </Button>
              </div>
            ))
          )}
        </div>
      </div>
    </Card>
  );
}
