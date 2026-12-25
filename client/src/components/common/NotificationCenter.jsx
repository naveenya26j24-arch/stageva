import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Bell, BellRing, X } from 'lucide-react';
import { notificationService } from '../../services/notificationService';
import { Badge } from './Badge';
import { Button } from './Button';
import './NotificationCenter.css';

export function NotificationCenter() {
  const [open, setOpen] = useState(false);
  const [reminders, setReminders] = useState([]);
  const [permission, setPermission] = useState(() =>
    typeof Notification !== 'undefined' ? Notification.permission : 'unsupported'
  );

  useEffect(() => {
    let active = true;
    notificationService
      .getReminders()
      .then((list) => {
        if (active) setReminders(list || []);
      })
      .catch(() => null);
    return () => {
      active = false;
    };
  }, []);

  async function enablePushNotifications() {
    if (typeof Notification === 'undefined') return;
    const result = await Notification.requestPermission();
    setPermission(result);
    if (result === 'granted') {
      const next = reminders[0];
      new Notification('Stageva Reminders Enabled', {
        body: next
          ? `Upcoming ${next.kind}: ${next.title} on ${next.date}`
          : 'You will receive browser reminders for rehearsals, deadlines, and milestones.',
      });
    }
  }

  return (
    <div className="notif-wrap">
      <button
        type="button"
        className="notif-trigger"
        onClick={() => setOpen((prev) => !prev)}
        aria-label="Upcoming reminders and notifications"
        aria-expanded={open}
      >
        <Bell size={16} />
        {reminders.length > 0 ? (
          <span className="notif-badge">{reminders.length > 9 ? '9+' : reminders.length}</span>
        ) : null}
      </button>

      {open ? (
        <div className="notif-popover" role="dialog" aria-label="Stageva Reminders">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <strong style={{ fontSize: '0.95rem' }}>Reminders &amp; Deadlines</strong>
            <button
              type="button"
              onClick={() => setOpen(false)}
              style={{ background: 'transparent', border: 'none', cursor: 'pointer', color: 'var(--text-muted)' }}
              aria-label="Close notifications"
            >
              <X size={16} />
            </button>
          </div>

          {permission !== 'unsupported' && permission !== 'granted' ? (
            <Button size="sm" variant="secondary" onClick={enablePushNotifications}>
              <BellRing size={14} />
              <span>Enable Browser Push Reminders</span>
            </Button>
          ) : null}

          {reminders.length === 0 ? (
            <p style={{ fontSize: '0.84rem', color: 'var(--text-muted)' }}>
              No upcoming deadlines, rehearsals, or milestones.
            </p>
          ) : (
            <div className="stack-sm" style={{ maxHeight: 260, overflowY: 'auto' }}>
              {reminders.slice(0, 6).map((rem) => (
                <Link
                  key={rem.id}
                  to={rem.routePath}
                  className="notif-item"
                  onClick={() => setOpen(false)}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', gap: 6, marginBottom: 3 }}>
                    <Badge tone="accent">{rem.kind}</Badge>
                    <span style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>
                      {rem.date}
                    </span>
                  </div>
                  <strong>{rem.title}</strong>
                  <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
                    {rem.detail}
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      ) : null}
    </div>
  );
}
