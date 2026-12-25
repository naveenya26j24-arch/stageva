import { Milestone } from '../models/Milestone.js';
import { PerformancePlan } from '../models/PerformancePlan.js';
import { asyncHandler } from '../middleware/errorHandler.js';
import { createHttpError, requireValidObjectId } from '../middleware/validateRequest.js';

export const getProgressDashboard = asyncHandler(async (req, res) => {
  const scopeQuery = req.user
    ? req.user.role === 'admin'
      ? {}
      : { $or: [{ owner: req.user._id }, { owner: null }] }
    : { owner: null };

  const [milestones, plans] = await Promise.all([
    Milestone.find(scopeQuery)
      .populate('linkedPlan', 'title folkFormName')
      .sort({ targetDate: 1 })
      .lean(),
    PerformancePlan.find(scopeQuery).lean(),
  ]);

  let completedTasks = 0;
  let inProgressTasks = 0;
  let pendingTasks = 0;
  const categoryStats = new Map();
  const upcomingDeadlines = [];
  const todayIso = new Date().toISOString().slice(0, 10);

  const planProgress = plans.map((plan) => {
    const items = plan.checklist || [];
    const done = items.filter((t) => t.completed || t.status === 'Completed').length;
    const pct = items.length > 0 ? Math.round((done / items.length) * 100) : 0;

    if (plan.eventDate && plan.eventDate >= todayIso) {
      upcomingDeadlines.push({
        id: `plan-${plan._id}`,
        title: `${plan.title} (Stage Event)`,
        date: plan.eventDate,
        type: 'Performance',
        status: plan.status,
      });
    }

    for (const task of items) {
      const cat = task.category || 'Logistics';
      if (!categoryStats.has(cat)) {
        categoryStats.set(cat, { category: cat, completed: 0, pending: 0 });
      }
      const stat = categoryStats.get(cat);

      if (task.completed || task.status === 'Completed') {
        completedTasks += 1;
        stat.completed += 1;
      } else if (task.status === 'In Progress') {
        inProgressTasks += 1;
        stat.pending += 1;
      } else {
        pendingTasks += 1;
        stat.pending += 1;
      }

      if (task.dueDate && !task.completed && task.dueDate >= todayIso) {
        upcomingDeadlines.push({
          id: `task-${task._id}`,
          title: task.title,
          date: task.dueDate,
          type: 'Task Deadline',
          status: task.status || 'Pending',
          planTitle: plan.title,
        });
      }
    }

    return {
      planId: plan._id,
      title: plan.title,
      folkFormName: plan.folkFormName,
      totalTasks: items.length,
      completedTasks: done,
      readinessPercent: pct,
    };
  });

  for (const ms of milestones) {
    if (ms.targetDate && ms.status !== 'Achieved' && ms.targetDate >= todayIso) {
      upcomingDeadlines.push({
        id: `ms-${ms._id}`,
        title: `Milestone: ${ms.title}`,
        date: ms.targetDate,
        type: 'Milestone',
        status: ms.status,
      });
    }
  }

  upcomingDeadlines.sort((a, b) => a.date.localeCompare(b.date));

  const totalTasks = completedTasks + inProgressTasks + pendingTasks;
  const achievedMilestones = milestones.filter((m) => m.status === 'Achieved').length;
  const overallProgressPercent =
    totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

  res.json({
    success: true,
    data: {
      summary: {
        totalPlans: plans.length,
        totalTasks,
        completedTasks,
        inProgressTasks,
        pendingTasks,
        totalMilestones: milestones.length,
        achievedMilestones,
        overallProgressPercent,
      },
      milestones,
      upcomingDeadlines: upcomingDeadlines.slice(0, 8),
      planProgress,
      categoryBreakdown: Array.from(categoryStats.values()),
    },
  });
});

export const createMilestone = asyncHandler(async (req, res) => {
  const { title, description, targetDate, status, progressPercent, linkedPlan } = req.body;
  if (!title || !targetDate) {
    throw createHttpError(400, 'Milestone title and targetDate are required');
  }

  const resolvedStatus = status || 'Planned';
  const resolvedProgress =
    resolvedStatus === 'Achieved'
      ? 100
      : progressPercent !== undefined
        ? Number(progressPercent)
        : 0;

  const created = await Milestone.create({
    title: String(title).trim(),
    description: String(description || '').trim(),
    targetDate: String(targetDate).trim(),
    status: resolvedStatus,
    progressPercent: Math.min(100, Math.max(0, resolvedProgress)),
    linkedPlan: linkedPlan || null,
    owner: req.user ? req.user._id : null,
  });

  res.status(201).json({
    success: true,
    message: 'Milestone created',
    data: created,
  });
});

export const updateMilestone = asyncHandler(async (req, res) => {
  requireValidObjectId(req.params.id, 'milestone ID');
  const milestone = await Milestone.findById(req.params.id);
  if (!milestone) {
    throw createHttpError(404, 'Milestone not found');
  }
  if (
    milestone.owner &&
    (!req.user || (req.user.role !== 'admin' && milestone.owner.toString() !== req.user._id.toString()))
  ) {
    throw createHttpError(403, 'Not authorized to update this milestone');
  }

  for (const field of ['title', 'description', 'targetDate', 'status', 'progressPercent', 'linkedPlan']) {
    if (req.body[field] !== undefined) {
      milestone[field] = req.body[field];
    }
  }
  if (req.body.status === 'Achieved') {
    milestone.progressPercent = 100;
  }

  await milestone.save();

  res.json({
    success: true,
    message: 'Milestone updated',
    data: milestone,
  });
});

export const deleteMilestone = asyncHandler(async (req, res) => {
  requireValidObjectId(req.params.id, 'milestone ID');
  const milestone = await Milestone.findById(req.params.id);
  if (!milestone) {
    throw createHttpError(404, 'Milestone not found');
  }
  if (
    milestone.owner &&
    (!req.user || (req.user.role !== 'admin' && milestone.owner.toString() !== req.user._id.toString()))
  ) {
    throw createHttpError(403, 'Not authorized to delete this milestone');
  }

  await milestone.deleteOne();
  res.json({
    success: true,
    message: 'Milestone deleted',
  });
});
