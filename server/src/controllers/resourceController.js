import { StageGuide } from '../models/StageGuide.js';
import { FolkForm } from '../models/FolkForm.js';
import { PerformancePlan } from '../models/PerformancePlan.js';
import { asyncHandler } from '../middleware/errorHandler.js';

export const getResources = asyncHandler(async (req, res) => {
  const { category, search } = req.query;
  const query = {};

  if (category && category !== 'All') {
    query.category = category;
  }
  if (search && search.trim()) {
    const regex = new RegExp(search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    query.$or = [{ title: regex }, { summary: regex }, { keyPoints: regex }];
  }

  const [guides, categories] = await Promise.all([
    StageGuide.find(query).sort({ category: 1, title: 1 }).lean(),
    StageGuide.distinct('category'),
  ]);

  res.json({
    success: true,
    total: guides.length,
    categories: categories.sort(),
    data: guides,
  });
});

export const createResource = asyncHandler(async (req, res) => {
  const guide = await StageGuide.create(req.body);
  res.status(201).json({
    success: true,
    message: 'Stage guide added',
    data: guide,
  });
});

export const getOverviewStats = asyncHandler(async (req, res) => {
  const [folkCount, planCount, guideCount, regions, featuredForms, recentPlans] =
    await Promise.all([
      FolkForm.countDocuments(),
      PerformancePlan.countDocuments(),
      StageGuide.countDocuments(),
      FolkForm.distinct('region'),
      FolkForm.find({ featured: true }).sort({ title: 1 }).limit(4).lean(),
      PerformancePlan.find()
        .populate('folkForm', 'title slug region accentColor')
        .sort({ updatedAt: -1 })
        .limit(3),
    ]);

  res.json({
    success: true,
    data: {
      counts: {
        folkForms: folkCount,
        regions: regions.length,
        plans: planCount,
        guides: guideCount,
      },
      featuredForms,
      recentPlans,
    },
  });
});
