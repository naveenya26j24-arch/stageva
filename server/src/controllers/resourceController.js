import { StageGuide } from '../models/StageGuide.js';
import { FolkForm } from '../models/FolkForm.js';
import { PerformancePlan } from '../models/PerformancePlan.js';
import { asyncHandler } from '../middleware/errorHandler.js';

export const getGuides = asyncHandler(async (req, res) => {
  const { category, search } = req.query;
  const query = {};

  if (category && category !== 'All') {
    query.category = category;
  }
  if (search && search.trim()) {
    const regex = new RegExp(search.trim(), 'i');
    query.$or = [{ title: regex }, { summary: regex }, { content: regex }];
  }

  const guides = await StageGuide.find(query).sort({ category: 1, title: 1 });
  res.json({
    success: true,
    count: guides.length,
    data: guides,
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
