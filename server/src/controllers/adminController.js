import { User } from '../models/User.js';
import { FolkForm } from '../models/FolkForm.js';
import { PerformancePlan } from '../models/PerformancePlan.js';
import { StageGuide } from '../models/StageGuide.js';
import { FolkVideo } from '../models/FolkVideo.js';
import { GalleryImage } from '../models/GalleryImage.js';
import { QuizQuestion } from '../models/QuizQuestion.js';
import { Feedback } from '../models/Feedback.js';
import { asyncHandler } from '../middleware/errorHandler.js';
import { createHttpError, requireValidObjectId } from '../middleware/validateRequest.js';

export const getAdminOverview = asyncHandler(async (_req, res) => {
  const [
    totalUsers,
    adminUsers,
    folkFormsCount,
    plansCount,
    guidesCount,
    videosCount,
    galleryCount,
    quizCount,
    feedbackCount,
    newFeedbackCount,
    recentUsers,
  ] = await Promise.all([
    User.countDocuments(),
    User.countDocuments({ role: 'admin' }),
    FolkForm.countDocuments(),
    PerformancePlan.countDocuments(),
    StageGuide.countDocuments(),
    FolkVideo.countDocuments(),
    GalleryImage.countDocuments(),
    QuizQuestion.countDocuments(),
    Feedback.countDocuments(),
    Feedback.countDocuments({ status: 'New' }),
    User.find().sort({ createdAt: -1 }).limit(8),
  ]);

  res.json({
    success: true,
    data: {
      counts: {
        totalUsers,
        adminUsers,
        regularUsers: totalUsers - adminUsers,
        folkFormsCount,
        plansCount,
        guidesCount,
        videosCount,
        galleryCount,
        quizCount,
        feedbackCount,
        newFeedbackCount,
      },
      recentUsers: recentUsers.map((u) => u.toSafeJSON()),
    },
  });
});

export const getAdminAnalytics = asyncHandler(async (_req, res) => {
  const [formsByCategory, formsByRegion, plansByStatus, feedbackByStatus] = await Promise.all([
    FolkForm.aggregate([
      { $group: { _id: '$category', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
    ]),
    FolkForm.aggregate([
      { $group: { _id: '$region', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
    ]),
    PerformancePlan.aggregate([
      { $group: { _id: '$status', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
    ]),
    Feedback.aggregate([
      { $group: { _id: '$status', count: { $sum: 1 } } },
    ]),
  ]);

  res.json({
    success: true,
    data: {
      formsByCategory: formsByCategory.map((item) => ({ name: item._id, count: item.count })),
      formsByRegion: formsByRegion.map((item) => ({ name: item._id, count: item.count })),
      plansByStatus: plansByStatus.map((item) => ({ name: item._id, count: item.count })),
      feedbackByStatus: feedbackByStatus.map((item) => ({ name: item._id, count: item.count })),
    },
  });
});

export const listUsers = asyncHandler(async (req, res) => {
  const search = String(req.query.search || '').trim();
  const role = String(req.query.role || 'All').trim();
  const filter = {};

  if (role && role !== 'All') {
    filter.role = role;
  }
  if (search) {
    const regex = new RegExp(search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    filter.$or = [{ name: regex }, { email: regex }];
  }

  const users = await User.find(filter).sort({ createdAt: -1 });
  res.json({
    success: true,
    total: users.length,
    data: users.map((u) => u.toSafeJSON()),
  });
});

export const updateUserByAdmin = asyncHandler(async (req, res) => {
  requireValidObjectId(req.params.id, 'user ID');

  const target = await User.findById(req.params.id);
  if (!target) {
    throw createHttpError(404, 'User not found');
  }

  const isSelf = target._id.toString() === req.user._id.toString();

  if (req.body.role !== undefined) {
    if (!['user', 'admin'].includes(req.body.role)) {
      throw createHttpError(400, 'Role must be either user or admin');
    }
    if (isSelf && req.body.role !== 'admin') {
      throw createHttpError(400, 'Administrators cannot remove their own admin role');
    }
    target.role = req.body.role;
  }

  if (typeof req.body.isActive === 'boolean') {
    if (isSelf && !req.body.isActive) {
      throw createHttpError(400, 'Administrators cannot suspend their own account');
    }
    target.isActive = req.body.isActive;
  }

  await target.save();

  res.json({
    success: true,
    message: `Updated ${target.name}`,
    data: target.toSafeJSON(),
  });
});

export const deleteUserByAdmin = asyncHandler(async (req, res) => {
  requireValidObjectId(req.params.id, 'user ID');

  if (req.params.id === req.user._id.toString()) {
    throw createHttpError(400, 'Administrators cannot delete their own account');
  }

  const deleted = await User.findByIdAndDelete(req.params.id);
  if (!deleted) {
    throw createHttpError(404, 'User not found');
  }

  res.json({
    success: true,
    message: `Removed user ${deleted.email}`,
  });
});

export const deleteFolkFormByAdmin = asyncHandler(async (req, res) => {
  requireValidObjectId(req.params.id, 'folk form ID');
  const deleted = await FolkForm.findByIdAndDelete(req.params.id);
  if (!deleted) {
    throw createHttpError(404, 'Folk performance form not found');
  }
  res.json({
    success: true,
    message: `Removed ${deleted.title} from folk library`,
  });
});

export const createGuideByAdmin = asyncHandler(async (req, res) => {
  const created = await StageGuide.create(req.body);
  res.status(201).json({
    success: true,
    message: 'Stage guide published',
    data: created,
  });
});

export const deleteGuideByAdmin = asyncHandler(async (req, res) => {
  requireValidObjectId(req.params.id, 'guide ID');
  const deleted = await StageGuide.findByIdAndDelete(req.params.id);
  if (!deleted) {
    throw createHttpError(404, 'Stage guide not found');
  }
  res.json({
    success: true,
    message: 'Stage guide removed',
  });
});
