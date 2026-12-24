import { PerformancePlan } from '../models/PerformancePlan.js';
import { FolkForm } from '../models/FolkForm.js';
import { asyncHandler } from '../middleware/errorHandler.js';

function buildStarterChecklist(folkForm) {
  if (!folkForm) {
    return [
      { label: 'Confirm opening & closing ensemble positions', category: 'Choreography', completed: false },
      { label: 'Verify traditional costume & prop inventory', category: 'Costume & Props', completed: false },
      { label: 'Prepare rhythmic cue sheet for accompanists', category: 'Music & Cues', completed: false },
      { label: 'Walk through stage entry/exit spacing', category: 'Stage & Logistics', completed: false },
    ];
  }

  const instrumentsList = folkForm.instruments?.slice(0, 2).join(', ') || 'accompaniment instruments';
  const costumeItem = folkForm.costumesAndProps?.[0] || 'traditional attire & props';

  return [
    {
      label: `Master foundational posture & footwork for ${folkForm.title}`,
      category: 'Choreography',
      completed: false,
    },
    {
      label: `Block stage formation: ${folkForm.stageFormation}`,
      category: 'Stage & Logistics',
      completed: false,
    },
    {
      label: `Source and inspect ${costumeItem}`,
      category: 'Costume & Props',
      completed: false,
    },
    {
      label: `Coordinate tempo & cues with ${instrumentsList}`,
      category: 'Music & Cues',
      completed: false,
    },
    {
      label: 'Run full dress rehearsal with timed transitions',
      category: 'Stage & Logistics',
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
    const regex = new RegExp(search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    query.$or = [
      { title: regex },
      { folkFormTitle: regex },
      { venue: regex },
      { performerGroup: regex },
    ];
  }

  const plans = await PerformancePlan.find(query)
    .populate('folkForm', 'title slug region originPlace category accentColor')
    .sort({ updatedAt: -1 });

  res.json({
    success: true,
    total: plans.length,
    data: plans,
  });
});

export const getPlanById = asyncHandler(async (req, res) => {
  const plan = await PerformancePlan.findById(req.params.id).populate(
    'folkForm',
    'title slug region originPlace category instruments costumesAndProps stageFormation rhythmAndTempo accentColor'
  );

  if (!plan) {
    return res.status(404).json({
      success: false,
      message: 'Performance plan not found',
    });
  }

  return res.json({
    success: true,
    data: plan,
  });
});

export const createPlan = asyncHandler(async (req, res) => {
  const payload = { ...req.body };
  let linkedForm = null;

  if (payload.folkForm) {
    linkedForm = await FolkForm.findById(payload.folkForm).lean();
    if (linkedForm && !payload.folkFormTitle) {
      payload.folkFormTitle = linkedForm.title;
    }
  }

  if (!Array.isArray(payload.checklist) || payload.checklist.length === 0) {
    payload.checklist = buildStarterChecklist(linkedForm);
  }

  const created = await PerformancePlan.create(payload);
  const populated = await PerformancePlan.findById(created._id).populate(
    'folkForm',
    'title slug region originPlace category accentColor'
  );

  res.status(201).json({
    success: true,
    message: 'Performance plan created',
    data: populated,
  });
});

export const updatePlan = asyncHandler(async (req, res) => {
  const updated = await PerformancePlan.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  }).populate('folkForm', 'title slug region originPlace category accentColor');

  if (!updated) {
    return res.status(404).json({
      success: false,
      message: 'Performance plan not found',
    });
  }

  return res.json({
    success: true,
    message: 'Performance plan updated',
    data: updated,
  });
});

export const deletePlan = asyncHandler(async (req, res) => {
  const deleted = await PerformancePlan.findByIdAndDelete(req.params.id);

  if (!deleted) {
    return res.status(404).json({
      success: false,
      message: 'Performance plan not found',
    });
  }

  return res.json({
    success: true,
    message: 'Performance plan deleted',
  });
});

export const addChecklistItem = asyncHandler(async (req, res) => {
  const { label, category } = req.body;
  const plan = await PerformancePlan.findById(req.params.id);

  if (!plan) {
    return res.status(404).json({ success: false, message: 'Performance plan not found' });
  }

  plan.checklist.push({
    label,
    category: category || 'Choreography',
    completed: false,
  });
  await plan.save();

  return res.status(201).json({
    success: true,
    message: 'Checklist item added',
    data: plan,
  });
});

export const toggleChecklistItem = asyncHandler(async (req, res) => {
  const plan = await PerformancePlan.findById(req.params.id);
  if (!plan) {
    return res.status(404).json({ success: false, message: 'Performance plan not found' });
  }

  const item = plan.checklist.id(req.params.itemId);
  if (!item) {
    return res.status(404).json({ success: false, message: 'Checklist item not found' });
  }

  if (typeof req.body.completed === 'boolean') {
    item.completed = req.body.completed;
  } else {
    item.completed = !item.completed;
  }

  if (req.body.label) {
    item.label = req.body.label;
  }

  await plan.save();

  return res.json({
    success: true,
    message: 'Checklist updated',
    data: plan,
  });
});

export const removeChecklistItem = asyncHandler(async (req, res) => {
  const plan = await PerformancePlan.findById(req.params.id);
  if (!plan) {
    return res.status(404).json({ success: false, message: 'Performance plan not found' });
  }

  const item = plan.checklist.id(req.params.itemId);
  if (!item) {
    return res.status(404).json({ success: false, message: 'Checklist item not found' });
  }

  item.deleteOne();
  await plan.save();

  return res.json({
    success: true,
    message: 'Checklist item removed',
    data: plan,
  });
});

export const addRehearsalSession = asyncHandler(async (req, res) => {
  const plan = await PerformancePlan.findById(req.params.id);
  if (!plan) {
    return res.status(404).json({ success: false, message: 'Performance plan not found' });
  }

  plan.rehearsalSessions.push(req.body);
  await plan.save();

  return res.status(201).json({
    success: true,
    message: 'Rehearsal session scheduled',
    data: plan,
  });
});

export const removeRehearsalSession = asyncHandler(async (req, res) => {
  const plan = await PerformancePlan.findById(req.params.id);
  if (!plan) {
    return res.status(404).json({ success: false, message: 'Performance plan not found' });
  }

  const session = plan.rehearsalSessions.id(req.params.sessionId);
  if (!session) {
    return res.status(404).json({ success: false, message: 'Rehearsal session not found' });
  }

  session.deleteOne();
  await plan.save();

  return res.json({
    success: true,
    message: 'Rehearsal session removed',
    data: plan,
  });
});
