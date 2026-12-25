import { CalendarEvent } from '../models/CalendarEvent.js';
import { PerformancePlan } from '../models/PerformancePlan.js';
import { asyncHandler } from '../middleware/errorHandler.js';
import { createHttpError, requireValidObjectId } from '../middleware/validateRequest.js';

export const getCalendarEvents = asyncHandler(async (req, res) => {
  const { type } = req.query;

  const eventQuery = req.user
    ? req.user.role === 'admin'
      ? {}
      : { $or: [{ owner: req.user._id }, { owner: null }] }
    : { owner: null };

  const planQuery = req.user
    ? req.user.role === 'admin'
      ? {}
      : { $or: [{ owner: req.user._id }, { owner: null }] }
    : { owner: null };

  const [customEvents, plans] = await Promise.all([
    CalendarEvent.find(eventQuery).sort({ date: 1, time: 1 }).lean(),
    PerformancePlan.find(planQuery).lean(),
  ]);

  const combined = customEvents.map((ev) => ({
    ...ev,
    source: 'custom',
    editable: true,
  }));

  for (const plan of plans) {
    if (plan.eventDate) {
      combined.push({
        _id: `plan-perf-${plan._id}`,
        title: `${plan.title} (${plan.folkFormName})`,
        eventType: 'Performance',
        date: plan.eventDate,
        time: plan.eventTime || '18:00',
        location: plan.venue,
        description: plan.description || `Stage: ${plan.stageType} · Status: ${plan.status}`,
        reminderEnabled: true,
        linkedPlan: plan._id,
        source: 'plan',
        editable: false,
      });
    }

    for (const reh of plan.rehearsals || []) {
      if (reh.sessionDate) {
        combined.push({
          _id: `plan-reh-${reh._id}`,
          title: `Rehearsal: ${reh.focusArea}`,
          eventType: 'Rehearsal',
          date: reh.sessionDate,
          time: '17:00',
          location: plan.venue,
          description: `${plan.title} (${reh.durationMinutes} min)${reh.notes ? ` — ${reh.notes}` : ''}`,
          reminderEnabled: true,
          linkedPlan: plan._id,
          source: 'rehearsal',
          editable: false,
        });
      }
    }

    for (const task of plan.checklist || []) {
      if (task.dueDate) {
        combined.push({
          _id: `plan-task-${task._id}`,
          title: `Deadline: ${task.title}`,
          eventType: task.completed ? 'Task' : 'Deadline',
          date: task.dueDate,
          time: '12:00',
          location: plan.title,
          description: task.description || `Category: ${task.category}${task.assignee ? ` · Assignee: ${task.assignee}` : ''}`,
          reminderEnabled: !task.completed,
          linkedPlan: plan._id,
          source: 'task',
          editable: false,
        });
      }
    }
  }

  const filtered =
    type && type !== 'All' ? combined.filter((item) => item.eventType === type) : combined;

  filtered.sort((a, b) => `${a.date} ${a.time}`.localeCompare(`${b.date} ${b.time}`));

  res.json({
    success: true,
    count: filtered.length,
    data: filtered,
  });
});

export const createCalendarEvent = asyncHandler(async (req, res) => {
  const { title, eventType, date, time, location, description, reminderEnabled, reminderMinutesBefore, linkedPlan } = req.body;
  if (!title || !date) {
    throw createHttpError(400, 'Event title and date are required');
  }

  const created = await CalendarEvent.create({
    title: String(title).trim(),
    eventType: eventType || 'Rehearsal',
    date: String(date).trim(),
    time: String(time || '18:00').trim(),
    location: String(location || '').trim(),
    description: String(description || '').trim(),
    reminderEnabled: reminderEnabled !== undefined ? Boolean(reminderEnabled) : true,
    reminderMinutesBefore: Number(reminderMinutesBefore) || 60,
    linkedPlan: linkedPlan || null,
    owner: req.user ? req.user._id : null,
  });

  res.status(201).json({
    success: true,
    message: 'Calendar event created',
    data: { ...created.toObject(), source: 'custom', editable: true },
  });
});

export const updateCalendarEvent = asyncHandler(async (req, res) => {
  requireValidObjectId(req.params.id, 'calendar event ID');
  const event = await CalendarEvent.findById(req.params.id);
  if (!event) {
    throw createHttpError(404, 'Calendar event not found');
  }
  if (event.owner && (!req.user || (req.user.role !== 'admin' && event.owner.toString() !== req.user._id.toString()))) {
    throw createHttpError(403, 'Not authorized to edit this event');
  }

  for (const field of ['title', 'eventType', 'date', 'time', 'location', 'description', 'reminderEnabled', 'reminderMinutesBefore']) {
    if (req.body[field] !== undefined) {
      event[field] = req.body[field];
    }
  }
  await event.save();

  res.json({
    success: true,
    message: 'Calendar event updated',
    data: { ...event.toObject(), source: 'custom', editable: true },
  });
});

export const deleteCalendarEvent = asyncHandler(async (req, res) => {
  requireValidObjectId(req.params.id, 'calendar event ID');
  const event = await CalendarEvent.findById(req.params.id);
  if (!event) {
    throw createHttpError(404, 'Calendar event not found');
  }
  if (event.owner && (!req.user || (req.user.role !== 'admin' && event.owner.toString() !== req.user._id.toString()))) {
    throw createHttpError(403, 'Not authorized to delete this event');
  }

  await event.deleteOne();
  res.json({
    success: true,
    message: 'Calendar event removed',
  });
});
