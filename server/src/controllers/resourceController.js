import mongoose from 'mongoose';
import { StageGuide } from '../models/StageGuide.js';
import { FolkForm } from '../models/FolkForm.js';
import { PerformancePlan } from '../models/PerformancePlan.js';
import { asyncHandler } from '../middleware/errorHandler.js';
import { createHttpError } from '../middleware/validateRequest.js';

export const getGuides = asyncHandler(async (req, res) => {
  const { category, search } = req.query;
  const query = {};

  if (category && category !== 'All') {
    query.category = category;
  }
  if (search && search.trim()) {
    const regex = new RegExp(search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    query.$or = [
      { title: regex },
      { summary: regex },
      { content: regex },
      { author: regex },
      { source: regex },
    ];
  }

  const guides = await StageGuide.find(query).sort({ category: 1, title: 1 });
  res.json({
    success: true,
    count: guides.length,
    data: guides,
  });
});

export const getGuideByIdOrSlug = asyncHandler(async (req, res) => {
  const { identifier } = req.params;
  const filter = mongoose.Types.ObjectId.isValid(identifier)
    ? { $or: [{ _id: identifier }, { slug: identifier.toLowerCase() }] }
    : { slug: identifier.toLowerCase() };

  const guide = await StageGuide.findOne(filter).lean();
  if (!guide) {
    throw createHttpError(404, 'Learning article not found');
  }

  const relatedGuides = await StageGuide.find({
    _id: { $ne: guide._id },
    category: guide.category,
  })
    .limit(3)
    .lean();

  res.json({
    success: true,
    data: {
      ...guide,
      relatedGuides,
    },
  });
});

export const getPlatformStats = asyncHandler(async (_req, res) => {
  const [folkFormsCount, plansCount, guidesCount, regions, activePlans] = await Promise.all([
    FolkForm.countDocuments(),
    PerformancePlan.countDocuments(),
    StageGuide.countDocuments(),
    FolkForm.distinct('region'),
    PerformancePlan.countDocuments({ status: { $in: ['Rehearsing', 'Stage-Ready'] } }),
  ]);

  res.json({
    success: true,
    data: {
      folkFormsCount,
      plansCount,
      guidesCount,
      regionsCount: regions.length,
      activePlansCount: activePlans,
    },
  });
});

export const getDashboardData = asyncHandler(async (_req, res) => {
  const [
    folkFormsCount,
    plansCount,
    guidesCount,
    regions,
    activePlansCount,
    featuredForms,
    recentForms,
    categoryAgg,
    upcomingPlans,
    learningShortcuts,
  ] = await Promise.all([
    FolkForm.countDocuments(),
    PerformancePlan.countDocuments(),
    StageGuide.countDocuments(),
    FolkForm.distinct('region'),
    PerformancePlan.countDocuments({ status: { $in: ['Rehearsing', 'Stage-Ready'] } }),
    FolkForm.find({ featured: true }).sort({ title: 1 }).limit(4).lean(),
    FolkForm.find().sort({ createdAt: -1 }).limit(4).lean(),
    FolkForm.aggregate([
      { $group: { _id: '$category', count: { $sum: 1 } } },
      { $sort: { count: -1, _id: 1 } },
    ]),
    PerformancePlan.find()
      .populate('folkForm', 'title slug region accentColor')
      .sort({ eventDate: 1, updatedAt: -1 })
      .limit(4),
    StageGuide.find().sort({ category: 1 }).limit(4).lean(),
  ]);

  res.json({
    success: true,
    data: {
      stats: {
        folkFormsCount,
        plansCount,
        guidesCount,
        regionsCount: regions.length,
        activePlansCount,
      },
      featuredForms,
      recentForms,
      popularCategories: categoryAgg.map((item) => ({
        name: item._id,
        count: item.count,
      })),
      upcomingPlans,
      learningShortcuts,
    },
  });
});
