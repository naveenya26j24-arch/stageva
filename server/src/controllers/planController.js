import { PerformancePlan } from '../models/PerformancePlan.js';
import { FolkForm } from '../models/FolkForm.js';
import { asyncHandler } from '../middleware/errorHandler.js';
import { createHttpError, requireValidObjectId } from '../middleware/validateRequest.js';

function buildStarterChecklist(folkForm) {
  const formLabel = folkForm ? folkForm.title : 'Folk Performance';
  const instrumentsText =
    folkForm && folkForm.instruments.length > 0
      ? `Confirm availability and tuning for ${folkForm.instruments.slice(0, 3).join(', ')}`
      : 'Confirm folk instruments and backing audio track';
  const costumeText =
    folkForm && folkForm.costumesAndProps.length > 0
      ? `Prepare ${folkForm.costumesAndProps.slice(0, 2).join(' & ')} for all performers`
      : 'Finalize traditional costume pieces and handheld props';

  return [
    {
      title: `Break down core ${formLabel} footwork and posture sequences`,
      category: 'Choreography',
      completed: false,
    },
    {
      title: instrumentsText,
      category: 'Music & Audio',
      completed: false,
    },
    {
      title: costumeText,
      category: 'Costume & Props',
      completed: false,
    },
    {
      title: 'Map entry, center formation, and exit cues on stage grid',
      category: 'Stage & Lighting',
      completed: false,
    },
    {
      title: 'Run full dress rehearsal with timed audio and lighting transitions',
      category: 'Logistics',
      completed: false,
    },
  ];
}

function assertPlanAccess(plan, user) {
  if (!plan.owner) return;
  if (!user) {
    throw createHttpError(401, 'Sign in to access or modify this performance plan');
  }
  if (user.role !== 'admin' && plan.owner.toString() !== user._id.toString()) {
    throw createHttpError(403, 'You do not have permission to modify this performance plan');
  }
}

export const getPlans = asyncHandler(async (req, res) => {
  const { status, search, mine } = req.query;
  const query = {};

  if (req.user) {
    if (mine === 'true') {
      query.owner = req.user._id;
    } else if (req.user.role !== 'admin') {
      query.$or = [{ owner: req.user._id }, { owner: null }];
    }
  } else {
    query.owner = null;
  }

  if (status && status !== 'All') {
    query.status = status;
  }
  if (search && search.trim()) {
    const regex = new RegExp(search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    const searchCond = [
      { title: regex },
      { folkFormName: regex },
      { venue: regex },
      { performanceType: regex },
      { description: regex },
    ];
    if (query.$or) {
      query.$and = [{ $or: query.$or }, { $or: searchCond }];
      delete query.$or;
    } else {
      query.$or = searchCond;
    }
  }

  const plans = await PerformancePlan.find(query)
    .populate('folkForm', 'title slug region originPlace category accentColor')
    .sort({ updatedAt: -1 });

  res.json({
    success: true,
    count: plans.length,
    data: plans,
  });
});

export const getPlanById = asyncHandler(async (req, res) => {
  requireValidObjectId(req.params.id, 'plan ID');
  const plan = await PerformancePlan.findById(req.params.id).populate('folkForm');

  if (!plan) {
    throw createHttpError(404, 'Performance plan not found');
  }

  assertPlanAccess(plan, req.user);

  res.json({
    success: true,
    data: plan,
  });
});

export const createPlan = asyncHandler(async (req, res) => {
  const {
    title,
    description,
    performanceType,
    folkFormId,
    folkFormName,
    performerGroup,
    eventDate,
    eventTime,
    venue,
    stageType,
    status,
    costumeNotes,
    musicAndCueNotes,
    additionalNotes,
    checklist,
    rehearsals,
  } = req.body;

  if (!title || (!folkFormId && !folkFormName)) {
    throw createHttpError(400, 'Plan title and folk form selection are required');
  }

  let linkedForm = null;
  if (folkFormId) {
    requireValidObjectId(folkFormId, 'folkFormId');
    linkedForm = await FolkForm.findById(folkFormId);
    if (!linkedForm) {
      throw createHttpError(404, 'Referenced folk form not found');
    }
  }

  const resolvedChecklist =
    Array.isArray(checklist) && checklist.length > 0
      ? checklist
      : buildStarterChecklist(linkedForm);

  const plan = await PerformancePlan.create({
    title,
    owner: req.user ? req.user._id : null,
    description: description || '',
    performanceType: performanceType || (linkedForm ? linkedForm.category : 'Folk Dance'),
    folkForm: linkedForm ? linkedForm._id : null,
    folkFormName: linkedForm ? linkedForm.title : folkFormName,
    performerGroup: performerGroup || 'Learner Ensemble',
    eventDate: eventDate || '',
    eventTime: eventTime || '',
    venue: venue || 'Community Auditorium',
    stageType: stageType || 'Proscenium',
    status: status || 'Draft',
    costumeNotes:
      costumeNotes ||
      (linkedForm ? `Recommended attire: ${linkedForm.costumesAndProps.join(', ')}` : ''),
    musicAndCueNotes:
      musicAndCueNotes || (linkedForm ? `Rhythm reference: ${linkedForm.rhythmAndTempo}` : ''),
    additionalNotes: additionalNotes || '',
    checklist: resolvedChecklist,
    rehearsals: Array.isArray(rehearsals) ? rehearsals : [],
  });

  const populated = await PerformancePlan.findById(plan._id).populate(
    'folkForm',
    'title slug region originPlace category accentColor'
  );

  res.status(201).json({
    success: true,
    data: populated,
  });
});

export const updatePlan = asyncHandler(async (req, res) => {
  requireValidObjectId(req.params.id, 'plan ID');
  const existing = await PerformancePlan.findById(req.params.id);
  if (!existing) {
    throw createHttpError(404, 'Performance plan not found');
  }
  assertPlanAccess(existing, req.user);

  const allowedFields = [
    'title',
    'description',
    'performanceType',
    'folkFormName',
    'performerGroup',
    'eventDate',
    'eventTime',
    'venue',
    'stageType',
    'status',
    'costumeNotes',
    'musicAndCueNotes',
    'additionalNotes',
  ];

  for (const field of allowedFields) {
    if (req.body[field] !== undefined) {
      existing[field] = req.body[field];
    }
  }

  await existing.save();
  const updated = await PerformancePlan.findById(existing._id).populate(
    'folkForm',
    'title slug region originPlace category accentColor'
  );

  res.json({
    success: true,
    data: updated,
  });
});

export const deletePlan = asyncHandler(async (req, res) => {
  requireValidObjectId(req.params.id, 'plan ID');
  const existing = await PerformancePlan.findById(req.params.id);
  if (!existing) {
    throw createHttpError(404, 'Performance plan not found');
  }
  assertPlanAccess(existing, req.user);

  await existing.deleteOne();

  res.json({
    success: true,
    message: 'Performance plan deleted',
  });
});

export const addChecklistItem = asyncHandler(async (req, res) => {
  requireValidObjectId(req.params.id, 'plan ID');
  const { title, description, category, dueDate, status, assignee } = req.body;
  if (!title || !title.trim()) {
    throw createHttpError(400, 'Task title is required');
  }

  const plan = await PerformancePlan.findById(req.params.id);
  if (!plan) {
    throw createHttpError(404, 'Performance plan not found');
  }
  assertPlanAccess(plan, req.user);

  const resolvedStatus = status || 'Pending';
  plan.checklist.push({
    title: title.trim(),
    description: String(description || '').trim(),
    category: category || 'Logistics',
    dueDate: String(dueDate || '').trim(),
    status: resolvedStatus,
    assignee: String(assignee || '').trim(),
    completed: resolvedStatus === 'Completed',
  });
  await plan.save();

  res.status(201).json({
    success: true,
    data: plan,
  });
});

export const toggleChecklistItem = asyncHandler(async (req, res) => {
  requireValidObjectId(req.params.id, 'plan ID');
  requireValidObjectId(req.params.itemId, 'checklist item ID');

  const plan = await PerformancePlan.findById(req.params.id);
  if (!plan) {
    throw createHttpError(404, 'Performance plan not found');
  }
  assertPlanAccess(plan, req.user);

  const item = plan.checklist.id(req.params.itemId);
  if (!item) {
    throw createHttpError(404, 'Checklist item not found');
  }

  if (req.body.title !== undefined) item.title = String(req.body.title).trim();
  if (req.body.description !== undefined) item.description = String(req.body.description).trim();
  if (req.body.category !== undefined) item.category = req.body.category;
  if (req.body.dueDate !== undefined) item.dueDate = String(req.body.dueDate).trim();
  if (req.body.assignee !== undefined) item.assignee = String(req.body.assignee).trim();

  if (req.body.status !== undefined) {
    item.status = req.body.status;
    item.completed = req.body.status === 'Completed';
  } else if (req.body.completed !== undefined) {
    item.completed = Boolean(req.body.completed);
    item.status = item.completed ? 'Completed' : 'Pending';
  } else if (
    req.body.title === undefined &&
    req.body.description === undefined &&
    req.body.dueDate === undefined &&
    req.body.assignee === undefined &&
    req.body.category === undefined
  ) {
    item.completed = !item.completed;
    item.status = item.completed ? 'Completed' : 'Pending';
  }

  await plan.save();

  res.json({
    success: true,
    data: plan,
  });
});

export const deleteChecklistItem = asyncHandler(async (req, res) => {
  requireValidObjectId(req.params.id, 'plan ID');
  requireValidObjectId(req.params.itemId, 'checklist item ID');

  const plan = await PerformancePlan.findById(req.params.id);
  if (!plan) {
    throw createHttpError(404, 'Performance plan not found');
  }
  assertPlanAccess(plan, req.user);

  const item = plan.checklist.id(req.params.itemId);
  if (!item) {
    throw createHttpError(404, 'Checklist item not found');
  }

  item.deleteOne();
  await plan.save();

  res.json({
    success: true,
    data: plan,
  });
});

export const addRehearsalSession = asyncHandler(async (req, res) => {
  requireValidObjectId(req.params.id, 'plan ID');
  const { sessionDate, focusArea, durationMinutes, notes } = req.body;

  if (!sessionDate || !focusArea) {
    throw createHttpError(400, 'Session date and focus area are required');
  }

  const plan = await PerformancePlan.findById(req.params.id);
  if (!plan) {
    throw createHttpError(404, 'Performance plan not found');
  }

  plan.rehearsals.push({
    sessionDate,
    focusArea,
    durationMinutes: Number(durationMinutes) || 60,
    notes: notes || '',
  });
  await plan.save();

  res.status(201).json({
    success: true,
    data: plan,
  });
});

export const deleteRehearsalSession = asyncHandler(async (req, res) => {
  requireValidObjectId(req.params.id, 'plan ID');
  requireValidObjectId(req.params.sessionId, 'rehearsal session ID');

  const plan = await PerformancePlan.findById(req.params.id);
  if (!plan) {
    throw createHttpError(404, 'Performance plan not found');
  }

  const session = plan.rehearsals.id(req.params.sessionId);
  if (!session) {
    throw createHttpError(404, 'Rehearsal session not found');
  }

  session.deleteOne();
  await plan.save();

  res.json({
    success: true,
    data: plan,
  });
});
