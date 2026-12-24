import { FolkForm } from '../models/FolkForm.js';
import { StageGuide } from '../models/StageGuide.js';
import { PerformancePlan } from '../models/PerformancePlan.js';
import { folkFormsSeed, stageGuidesSeed, buildSamplePlans } from './seedData.js';

export async function seedDatabase({ reset = false } = {}) {
  if (reset) {
    await Promise.all([
      PerformancePlan.deleteMany({}),
      FolkForm.deleteMany({}),
      StageGuide.deleteMany({}),
    ]);
  }

  let folkCount = await FolkForm.countDocuments();
  let guideCount = await StageGuide.countDocuments();
  let planCount = await PerformancePlan.countDocuments();

  if (folkCount === 0) {
    await FolkForm.insertMany(folkFormsSeed);
    folkCount = await FolkForm.countDocuments();
  }

  if (guideCount === 0) {
    await StageGuide.insertMany(stageGuidesSeed);
    guideCount = await StageGuide.countDocuments();
  }

  if (planCount === 0) {
    const allForms = await FolkForm.find().lean();
    const bySlug = new Map(allForms.map((item) => [item.slug, item]));
    const samplePlans = buildSamplePlans(bySlug);
    await PerformancePlan.insertMany(samplePlans);
    planCount = await PerformancePlan.countDocuments();
  }

  return {
    folkForms: folkCount,
    stageGuides: guideCount,
    plans: planCount,
  };
}

export async function seedIfEmpty() {
  const folkCount = await FolkForm.countDocuments();
  if (folkCount === 0) {
    return seedDatabase({ reset: false });
  }
  return null;
}
