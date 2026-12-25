import { Router } from 'express';
import { PerformancePlan } from '../models/PerformancePlan.js';
import { CalendarEvent } from '../models/CalendarEvent.js';
import { Milestone } from '../models/Milestone.js';
import { asyncHandler } from '../middleware/errorHandler.js';
import { optionalAuth } from '../middleware/authMiddleware.js';

const router = Router();

router.get(
  '/reminders',
  optionalAuth,
  asyncHandler(async (req, res) => {
    const scopeQuery = req.user
      ? req.user.role === 'admin'
        ? {}
        : { $or: [{ owner: req.user._id }, { owner: null }] }
      : { owner: null };

    const todayIso = new Date().toISOString().slice(0, 10);

    const [plans, events, milestones] = await Promise.all([
      PerformancePlan.find(scopeQuery).lean(),
      CalendarEvent.find({ ...scopeQuery, reminderEnabled: true }).lean(),
      Milestone.find({ ...scopeQuery, status: { $ne: 'Achieved' } }).lean(),
    ]);

    const reminders = [];

    for (const plan of plans) {
      if (plan.eventDate && plan.eventDate >= todayIso) {
        reminders.push({
          id: `perf-${plan._id}`,
          kind: 'Performance',
          title: plan.title,
          date: plan.eventDate,
          time: plan.eventTime || '18:00',
          detail: `${plan.folkFormName} at ${plan.venue}`,
          routePath: `/planner/${plan._id}`,
        });
      }

      for (const reh of plan.rehearsals || []) {
        if (reh.sessionDate && reh.sessionDate >= todayIso) {
          reminders.push({
            id: `reh-${reh._id}`,
            kind: 'Rehearsal',
            title: `Rehearsal: ${reh.focusArea}`,
            date: reh.sessionDate,
            time: '17:00',
            detail: `${plan.title} (${reh.durationMinutes} mins)`,
            routePath: `/planner/${plan._id}`,
          });
        }
      }

      for (const task of plan.checklist || []) {
        if (task.dueDate && !task.completed && task.dueDate >= todayIso) {
          reminders.push({
            id: `task-${task._id}`,
            kind: 'Deadline',
            title: `Task Due: ${task.title}`,
            date: task.dueDate,
            time: '12:00',
            detail: plan.title,
            routePath: `/planner/${plan._id}`,
          });
        }
      }
    }

    for (const ev of events) {
      if (ev.date >= todayIso) {
        reminders.push({
          id: `ev-${ev._id}`,
          kind: ev.eventType,
          title: ev.title,
          date: ev.date,
          time: ev.time || '18:00',
          detail: ev.location || ev.description || 'Calendar Event',
          routePath: '/calendar',
        });
      }
    }

    for (const ms of milestones) {
      if (ms.targetDate >= todayIso) {
        reminders.push({
          id: `ms-${ms._id}`,
          kind: 'Milestone',
          title: `Milestone: ${ms.title}`,
          date: ms.targetDate,
          time: '09:00',
          detail: `${ms.status} (${ms.progressPercent ?? 0}%)`,
          routePath: '/progress',
        });
      }
    }

    reminders.sort((a, b) => `${a.date} ${a.time}`.localeCompare(`${b.date} ${b.time}`));

    res.json({
      success: true,
      count: reminders.length,
      data: reminders.slice(0, 12),
    });
  })
);

export default router;
