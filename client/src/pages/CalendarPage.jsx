import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Bell,
  Calendar as CalendarIcon,
  ChevronLeft,
  ChevronRight,
  Clock,
  Edit3,
  MapPin,
  Plus,
  Trash2,
} from 'lucide-react';
import { calendarService } from '../services/calendarService';
import { useAsync } from '../hooks/useAsync';
import { Button } from '../components/common/Button';
import { Card } from '../components/common/Card';
import { Badge } from '../components/common/Badge';
import { Modal } from '../components/common/Modal';
import { LoadingSpinner } from '../components/common/LoadingSpinner';
import './CalendarPage.css';

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const EVENT_TYPES = ['All', 'Performance', 'Rehearsal', 'Task', 'Deadline'];

function toIsoDate(dateObj) {
  const y = dateObj.getFullYear();
  const m = String(dateObj.getMonth() + 1).padStart(2, '0');
  const d = String(dateObj.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function CalendarPage({ showToast }) {
  const todayIso = toIsoDate(new Date());
  const [viewMode, setViewMode] = useState('month');
  const [cursorDate, setCursorDate] = useState(() => new Date());
  const [selectedDate, setSelectedDate] = useState(todayIso);
  const [typeFilter, setTypeFilter] = useState('All');

  const [modalOpen, setModalOpen] = useState(false);
  const [editingEvent, setEditingEvent] = useState(null);
  const [formState, setFormState] = useState({
    title: '',
    eventType: 'Rehearsal',
    date: todayIso,
    time: '18:00',
    location: '',
    description: '',
    reminderEnabled: true,
  });

  const { data: events, loading, error, refetch } = useAsync(
    () => calendarService.list(typeFilter),
    [typeFilter]
  );

  const eventsByDate = useMemo(() => {
    const map = new Map();
    (events || []).forEach((ev) => {
      if (!map.has(ev.date)) map.set(ev.date, []);
      map.get(ev.date).push(ev);
    });
    return map;
  }, [events]);

  const calendarCells = useMemo(() => {
    if (viewMode === 'week') {
      const base = new Date(`${selectedDate}T00:00:00`);
      const dayOfWeek = base.getDay();
      const start = new Date(base);
      start.setDate(base.getDate() - dayOfWeek);
      return Array.from({ length: 7 }).map((_, idx) => {
        const d = new Date(start);
        d.setDate(start.getDate() + idx);
        return { dateObj: d, iso: toIsoDate(d), outsideMonth: false };
      });
    }

    const year = cursorDate.getFullYear();
    const month = cursorDate.getMonth();
    const firstDay = new Date(year, month, 1);
    const startOffset = firstDay.getDay();
    const startDate = new Date(year, month, 1 - startOffset);

    return Array.from({ length: 42 }).map((_, idx) => {
      const d = new Date(startDate);
      d.setDate(startDate.getDate() + idx);
      return {
        dateObj: d,
        iso: toIsoDate(d),
        outsideMonth: d.getMonth() !== month,
      };
    });
  }, [viewMode, cursorDate, selectedDate]);

  const selectedDayEvents = eventsByDate.get(selectedDate) || [];
  const upcomingReminders = useMemo(
    () =>
      (events || [])
        .filter((ev) => ev.reminderEnabled && ev.date >= todayIso)
        .slice(0, 5),
    [events, todayIso]
  );

  function shiftPeriod(delta) {
    if (viewMode === 'week') {
      const d = new Date(`${selectedDate}T00:00:00`);
      d.setDate(d.getDate() + delta * 7);
      setSelectedDate(toIsoDate(d));
      setCursorDate(d);
    } else {
      setCursorDate((prev) => new Date(prev.getFullYear(), prev.getMonth() + delta, 1));
    }
  }

  function openCreateModal() {
    setEditingEvent(null);
    setFormState({
      title: '',
      eventType: 'Rehearsal',
      date: selectedDate,
      time: '18:00',
      location: '',
      description: '',
      reminderEnabled: true,
    });
    setModalOpen(true);
  }

  function openEditModal(ev) {
    setEditingEvent(ev);
    setFormState({
      title: ev.title || '',
      eventType: ev.eventType || 'Rehearsal',
      date: ev.date || selectedDate,
      time: ev.time || '18:00',
      location: ev.location || '',
      description: ev.description || '',
      reminderEnabled: ev.reminderEnabled !== false,
    });
    setModalOpen(true);
  }

  async function handleSaveEvent(e) {
    e.preventDefault();
    try {
      if (editingEvent) {
        await calendarService.update(editingEvent._id, formState);
        if (showToast) showToast('Calendar event updated.', 'success');
      } else {
        await calendarService.create(formState);
        if (showToast) showToast('Calendar event scheduled.', 'success');
      }
      setModalOpen(false);
      await refetch();
    } catch (err) {
      if (showToast) showToast(err.message || 'Could not save event.', 'error');
    }
  }

  async function handleDeleteEvent(ev) {
    if (!window.confirm(`Delete event "${ev.title}"?`)) return;
    try {
      await calendarService.remove(ev._id);
      if (showToast) showToast('Event removed from calendar.', 'success');
      await refetch();
    } catch (err) {
      if (showToast) showToast(err.message || 'Could not delete event.', 'error');
    }
  }

  const monthHeading = cursorDate.toLocaleDateString('en-US', {
    month: 'long',
    year: 'numeric',
  });

  return (
    <div className="container page-section stack-lg">
      <div className="page-header" style={{ marginBottom: 0 }}>
        <div>
          <span className="page-eyebrow">
            <CalendarIcon size={14} /> Schedule &amp; Reminders
          </span>
          <h1 className="page-title">Stageva Calendar</h1>
          <p className="page-subtitle">
            View performances, ensemble rehearsals, tasks, and deadlines in Month or Week view.
          </p>
        </div>

        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <Link to="/planner">
            <Button variant="outline">Performance Planner</Button>
          </Link>
          <Button variant="primary" onClick={openCreateModal}>
            <Plus size={16} />
            <span>New Event</span>
          </Button>
        </div>
      </div>

      <div className="calendar-toolbar">
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <Button variant="outline" size="sm" onClick={() => shiftPeriod(-1)} aria-label="Previous">
            <ChevronLeft size={16} />
          </Button>
          <strong style={{ minWidth: 160, textAlign: 'center', fontFamily: 'var(--font-display)', fontSize: '1.3rem' }}>
            {monthHeading}
          </strong>
          <Button variant="outline" size="sm" onClick={() => shiftPeriod(1)} aria-label="Next">
            <ChevronRight size={16} />
          </Button>
        </div>

        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          {EVENT_TYPES.map((t) => (
            <Button
              key={t}
              size="sm"
              variant={typeFilter === t ? 'primary' : 'outline'}
              onClick={() => setTypeFilter(t)}
            >
              {t}
            </Button>
          ))}
        </div>

        <div style={{ display: 'flex', gap: 6 }}>
          <Button
            size="sm"
            variant={viewMode === 'month' ? 'secondary' : 'outline'}
            onClick={() => setViewMode('month')}
          >
            Month
          </Button>
          <Button
            size="sm"
            variant={viewMode === 'week' ? 'secondary' : 'outline'}
            onClick={() => setViewMode('week')}
          >
            Week
          </Button>
        </div>
      </div>

      {error ? <div className="error-banner">{error}</div> : null}

      {loading ? (
        <LoadingSpinner label="Loading calendar schedule..." />
      ) : (
        <div className="calendar-layout">
          <Card className="calendar-grid-card">
            <div className="calendar-weekdays">
              {WEEKDAYS.map((day) => (
                <div key={day}>{day}</div>
              ))}
            </div>
            <div className="calendar-days">
              {calendarCells.map(({ dateObj, iso, outsideMonth }) => {
                const dayEvents = eventsByDate.get(iso) || [];
                return (
                  <button
                    key={iso}
                    type="button"
                    className={`calendar-cell ${outsideMonth ? 'calendar-cell--muted' : ''} ${
                      selectedDate === iso ? 'calendar-cell--selected' : ''
                    }`}
                    onClick={() => setSelectedDate(iso)}
                  >
                    <span className="calendar-cell__date">{dateObj.getDate()}</span>
                    <div className="calendar-cell__dots">
                      {dayEvents.slice(0, 2).map((ev) => (
                        <span key={ev._id} className={`calendar-pill calendar-pill--${ev.eventType}`}>
                          {ev.title}
                        </span>
                      ))}
                      {dayEvents.length > 2 ? (
                        <span style={{ fontSize: '0.68rem', color: 'var(--text-muted)' }}>
                          +{dayEvents.length - 2} more
                        </span>
                      ) : null}
                    </div>
                  </button>
                );
              })}
            </div>
          </Card>

          <div className="stack-md">
            <Card>
              <div style={{ padding: 20 }} className="stack-md">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <h2 style={{ fontSize: '1.35rem' }}>Events on {selectedDate}</h2>
                  <Button size="sm" variant="outline" onClick={openCreateModal}>
                    <Plus size={14} /> Add
                  </Button>
                </div>

                {selectedDayEvents.length === 0 ? (
                  <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
                    No events scheduled for this date. Click Add to schedule a rehearsal or deadline.
                  </p>
                ) : (
                  <div className="stack-sm">
                    {selectedDayEvents.map((ev) => (
                      <div key={ev._id} className="calendar-event-item">
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                          <Badge tone="secondary">{ev.eventType}</Badge>
                          {ev.editable ? (
                            <div style={{ display: 'flex', gap: 4 }}>
                              <Button
                                size="sm"
                                variant="ghost"
                                onClick={() => openEditModal(ev)}
                                aria-label={`Edit ${ev.title}`}
                              >
                                <Edit3 size={14} />
                              </Button>
                              <Button
                                size="sm"
                                variant="ghost"
                                onClick={() => handleDeleteEvent(ev)}
                                aria-label={`Delete ${ev.title}`}
                              >
                                <Trash2 size={14} />
                              </Button>
                            </div>
                          ) : null}
                        </div>
                        <strong>{ev.title}</strong>
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                            <Clock size={12} /> {ev.time || 'All day'}
                          </span>
                          {ev.location ? (
                            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                              <MapPin size={12} /> {ev.location}
                            </span>
                          ) : null}
                        </div>
                        {ev.description ? (
                          <p style={{ fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
                            {ev.description}
                          </p>
                        ) : null}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </Card>

            <Card>
              <div style={{ padding: 20 }} className="stack-sm">
                <h3 style={{ fontSize: '1.15rem', display: 'flex', alignItems: 'center', gap: 8 }}>
                  <Bell size={16} color="var(--brand-primary)" />
                  <span>Upcoming Reminders</span>
                </h3>
                {upcomingReminders.length === 0 ? (
                  <p style={{ color: 'var(--text-muted)', fontSize: '0.88rem' }}>
                    No upcoming reminders scheduled.
                  </p>
                ) : (
                  upcomingReminders.map((rem) => (
                    <div
                      key={`rem-${rem._id}`}
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        gap: 8,
                        padding: '8px 0',
                        borderBottom: '1px solid var(--border-light)',
                        fontSize: '0.86rem',
                      }}
                    >
                      <div>
                        <strong>{rem.title}</strong>
                        <div style={{ color: 'var(--text-muted)', fontSize: '0.78rem' }}>
                          {rem.date} · {rem.time}
                        </div>
                      </div>
                      <Badge tone="accent">{rem.eventType}</Badge>
                    </div>
                  ))
                )}
              </div>
            </Card>
          </div>
        </div>
      )}

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingEvent ? 'Edit Calendar Event' : 'Create Calendar Event'}
      >
        <form className="form-grid" onSubmit={handleSaveEvent}>
          <label className="form-field form-field--full">
            <span className="form-label">Event Title *</span>
            <input
              className="form-input"
              required
              value={formState.title}
              onChange={(e) => setFormState((p) => ({ ...p, title: e.target.value }))}
              placeholder="e.g. Dress rehearsal with Thavil accompanist"
            />
          </label>

          <label className="form-field">
            <span className="form-label">Event Type</span>
            <select
              className="form-select"
              value={formState.eventType}
              onChange={(e) => setFormState((p) => ({ ...p, eventType: e.target.value }))}
            >
              <option value="Performance">Performance</option>
              <option value="Rehearsal">Rehearsal</option>
              <option value="Task">Task</option>
              <option value="Deadline">Deadline</option>
            </select>
          </label>

          <label className="form-field">
            <span className="form-label">Location / Venue</span>
            <input
              className="form-input"
              value={formState.location}
              onChange={(e) => setFormState((p) => ({ ...p, location: e.target.value }))}
              placeholder="Auditorium or Studio"
            />
          </label>

          <label className="form-field">
            <span className="form-label">Date *</span>
            <input
              type="date"
              className="form-input"
              required
              value={formState.date}
              onChange={(e) => setFormState((p) => ({ ...p, date: e.target.value }))}
            />
          </label>

          <label className="form-field">
            <span className="form-label">Time</span>
            <input
              type="time"
              className="form-input"
              value={formState.time}
              onChange={(e) => setFormState((p) => ({ ...p, time: e.target.value }))}
            />
          </label>

          <label className="form-field form-field--full">
            <span className="form-label">Details</span>
            <textarea
              className="form-textarea"
              rows={2}
              value={formState.description}
              onChange={(e) => setFormState((p) => ({ ...p, description: e.target.value }))}
            />
          </label>

          <label className="form-field form-field--full" style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            <input
              type="checkbox"
              checked={formState.reminderEnabled}
              onChange={(e) => setFormState((p) => ({ ...p, reminderEnabled: e.target.checked }))}
            />
            <span className="form-label">Enable upcoming reminder</span>
          </label>

          <div className="form-field form-field--full form-actions">
            <Button variant="outline" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary">
              {editingEvent ? 'Save Event' : 'Create Event'}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
