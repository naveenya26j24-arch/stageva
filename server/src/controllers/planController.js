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

export const getPlans = asyncHandler(async (req, res) => {
  const { status, search } = req.query;
  const query = {};

  if (status && status !== 'All') {
    query.status = status;
  }
  if (search && search.trim()) {
    const regex = new RegExp(search.trim(), 'i');
    query.$or = [{ title: regex }, { folkFormName: regex }, { venue: regex }];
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

  res.json({
    success: true,
    data: plan,
  });
});

export const createPlan = asyncHandler(async (req, res) => {
  const {
    title,
    folkFormId,
    folkFormName,
    performerGroup,
    eventDate,
    venue,
    stageType,
    status,
    costumeNotes,
    musicAndCueNotes,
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
    folkForm: linkedForm ? linkedForm._id : null,
    folkFormName: linkedForm ? linkedForm.title : folkFormName,
    performerGroup: performerGroup || 'Learner Ensemble',
    eventDate: eventDate || '',
    venue: venue || 'Community Auditorium',
    stageType: stageType || 'Proscenium',
    status: status || 'Draft',
    costumeNotes:
      costumeNotes ||
      (linkedForm ? `Recommended attire: ${linkedForm.costumesAndProps.join(', ')}` : ''),
    musicAndCueNotes:
      musicAndCueNotes || (linkedForm ? `Rhythm reference: ${linkedForm.rhythmAndTempo}` : ''),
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
  const allowedFields = [
    'title',
    'folkFormName',
    'performerGroup',
    'eventDate',
    'venue',
    'stageType',
    'status',
    'costumeNotes',
    'musicAndCueNotes',
  ];

  const updates = {};
  for (const field of allowedFields) {
    if (req.body[field] !== undefined) {
      updates[field] = req.body[field];
    }
  }

  const updated = await PerformancePlan.findByIdAndUpdate(req.params.id, updates, {
    new: true,
    runValidators: true,
  }).populate('folkForm', 'title slug region originPlace category accentColor');

  if (!updated) {
    throw createHttpError(404, 'Performance plan not found');
  }

  res.json({
    success: true,
    data: updated,
  });
});

export const deletePlan = asyncHandler(async (req, res) => {
  requireValidObjectId(req.params.id, 'plan ID');
  const deleted = await PerformancePlan.findByIdAndDelete(req.params.id);

  if (!deleted) {
    throw createHttpError(404, 'Performance plan not found');
  }

  res.json({
    success: true,
    message: 'Performance plan deleted',
  });
});

export const addChecklistItem = asyncHandler(async (req, res) => {
  requireValidObjectId(req.params.id, 'plan ID');
  const { title, category } = req.body;
  if (!title || !title.trim()) {
    throw createHttpError(400, 'Checklist item title is required');
  }

  const plan = await PerformancePlan.findById(req.params.id);
  if (!plan) {
    throw createHttpError(404, 'Performance plan not found');
  }

  plan.checklist.push({
    title: title.trim(),
    category: category || 'Logistics',
    completed: false,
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

  const item = plan.checklist.id(req.params.itemId);
  if (!item) {
    throw createHttpError(404, 'Checklist item not found');
  }

  item.completed =
    req.body.completed !== undefined ? Boolean(req.body.completed) : !item.completed;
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
