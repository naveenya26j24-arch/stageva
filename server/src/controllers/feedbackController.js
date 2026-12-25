import { Feedback } from '../models/Feedback.js';
import { asyncHandler } from '../middleware/errorHandler.js';
import { createHttpError, requireValidObjectId } from '../middleware/validateRequest.js';

export const submitFeedback = asyncHandler(async (req, res) => {
  const name = String(req.body.name || req.user?.name || '').trim();
  const email = String(req.body.email || req.user?.email || '').trim().toLowerCase();
  const message = String(req.body.message || '').trim();

  if (!name || !email || !message) {
    throw createHttpError(400, 'Name, email, and feedback message are required');
  }

  const created = await Feedback.create({
    name,
    email,
    category: req.body.category || 'General',
    rating: Math.min(5, Math.max(1, Number(req.body.rating) || 5)),
    message,
    user: req.user ? req.user._id : null,
  });

  res.status(201).json({
    success: true,
    message: 'Thank you! Your feedback has been submitted to the Stageva team.',
    data: created,
  });
});

export const listFeedback = asyncHandler(async (req, res) => {
  const { status } = req.query;
  const query = {};
  if (status && status !== 'All') {
    query.status = status;
  }

  const items = await Feedback.find(query).sort({ createdAt: -1 }).lean();
  res.json({
    success: true,
    count: items.length,
    data: items,
  });
});

export const updateFeedbackStatus = asyncHandler(async (req, res) => {
  requireValidObjectId(req.params.id, 'feedback ID');
  const item = await Feedback.findById(req.params.id);
  if (!item) {
    throw createHttpError(404, 'Feedback entry not found');
  }

  if (req.body.status !== undefined) {
    if (!['New', 'Reviewed', 'Resolved'].includes(req.body.status)) {
      throw createHttpError(400, 'Invalid feedback status');
    }
    item.status = req.body.status;
  }
  if (req.body.adminNote !== undefined) {
    item.adminNote = String(req.body.adminNote).trim();
  }

  await item.save();
  res.json({
    success: true,
    message: 'Feedback updated',
    data: item,
  });
});

export const deleteFeedback = asyncHandler(async (req, res) => {
  requireValidObjectId(req.params.id, 'feedback ID');
  const deleted = await Feedback.findByIdAndDelete(req.params.id);
  if (!deleted) {
    throw createHttpError(404, 'Feedback entry not found');
  }
  res.json({
    success: true,
    message: 'Feedback deleted',
  });
});
