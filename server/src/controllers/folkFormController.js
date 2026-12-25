import mongoose from 'mongoose';
import { FolkForm } from '../models/FolkForm.js';
import { StageGuide } from '../models/StageGuide.js';
import { asyncHandler } from '../middleware/errorHandler.js';
import { createHttpError, slugify } from '../middleware/validateRequest.js';

function parseStringList(value) {
  if (Array.isArray(value)) {
    return value.map((item) => String(item).trim()).filter(Boolean);
  }
  if (typeof value === 'string') {
    return value
      .split(',')
      .map((item) => item.trim())
      .filter(Boolean);
  }
  return [];
}

export const getFolkFormCategories = asyncHandler(async (_req, res) => {
  const [byCategory, byRegion, byState] = await Promise.all([
    FolkForm.aggregate([
      { $group: { _id: '$category', count: { $sum: 1 } } },
      { $sort: { count: -1, _id: 1 } },
    ]),
    FolkForm.aggregate([
      { $group: { _id: '$region', count: { $sum: 1 } } },
      { $sort: { count: -1, _id: 1 } },
    ]),
    FolkForm.aggregate([
      { $match: { state: { $nin: ['', null] } } },
      { $group: { _id: '$state', count: { $sum: 1 } } },
      { $sort: { count: -1, _id: 1 } },
    ]),
  ]);

  res.json({
    success: true,
    data: {
      categories: byCategory.map((c) => ({ name: c._id, count: c.count })),
      regions: byRegion.map((r) => ({ name: r._id, count: r.count })),
      states: byState.map((s) => ({ name: s._id, count: s.count })),
    },
  });
});

function escapeRegex(value = '') {
  return String(value).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export const getFolkFormSuggestions = asyncHandler(async (req, res) => {
  const q = String(req.query.q || '').trim();
  if (!q) {
    return res.json({ success: true, data: [] });
  }

  const regex = new RegExp(escapeRegex(q), 'i');
  const matches = await FolkForm.find({
    $or: [
      { title: regex },
      { state: regex },
      { region: regex },
      { category: regex },
      { originPlace: regex },
    ],
  })
    .select('title slug state region category')
    .limit(8)
    .lean();

  const suggestions = [];
  const seen = new Set();

  for (const m of matches) {
    const label = m.title;
    if (!seen.has(label)) {
      seen.add(label);
      suggestions.push({
        label,
        type: 'Performance',
        slug: m.slug,
        meta: `${m.state || m.originPlace} · ${m.category}`,
      });
    }
  }

  return res.json({
    success: true,
    data: suggestions,
  });
});

export const getFolkForms = asyncHandler(async (req, res) => {
  const { search, region, state, category, difficulty, featured } = req.query;
  const page = Math.max(1, parseInt(req.query.page, 10) || 1);
  const limit = Math.min(50, Math.max(1, parseInt(req.query.limit, 10) || 24));
  const query = {};

  if (region && region !== 'All') {
    query.region = region;
  }
  if (state && state !== 'All') {
    query.state = state;
  }
  if (category && category !== 'All') {
    query.category = category;
  }
  if (difficulty && difficulty !== 'All') {
    query.difficulty = difficulty;
  }
  if (featured === 'true') {
    query.featured = true;
  }
  if (search && search.trim()) {
    const regex = new RegExp(escapeRegex(search.trim()), 'i');
    query.$or = [
      { title: regex },
      { originPlace: regex },
      { state: regex },
      { region: regex },
      { category: regex },
      { summary: regex },
      { instruments: regex },
    ];
  }

  const skip = (page - 1) * limit;

  const [forms, total, regions, states, categories] = await Promise.all([
    FolkForm.find(query)
      .sort({ featured: -1, title: 1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    FolkForm.countDocuments(query),
    FolkForm.distinct('region'),
    FolkForm.distinct('state', { state: { $nin: ['', null] } }),
    FolkForm.distinct('category'),
  ]);

  const totalPages = Math.max(1, Math.ceil(total / limit));

  res.json({
    success: true,
    count: forms.length,
    total,
    page,
    limit,
    totalPages,
    filters: {
      regions: regions.sort(),
      states: states.sort(),
      categories: categories.sort(),
      difficulties: ['Beginner', 'Intermediate', 'Advanced'],
    },
    data: forms,
  });
});

export const getFolkFormByIdOrSlug = asyncHandler(async (req, res) => {
  const { identifier } = req.params;
  const filter = mongoose.Types.ObjectId.isValid(identifier)
    ? { _id: identifier }
    : { slug: identifier.toLowerCase() };

  const form = await FolkForm.findOne(filter).lean();
  if (!form) {
    throw createHttpError(404, 'Folk performance form not found');
  }

  const [relatedResources, relatedForms] = await Promise.all([
    StageGuide.find().sort({ category: 1 }).limit(3).lean(),
    FolkForm.find({
      _id: { $ne: form._id },
      $or: [{ region: form.region }, { category: form.category }],
    })
      .select('title slug region state category accentColor')
      .limit(3)
      .lean(),
  ]);

  res.json({
    success: true,
    data: {
      ...form,
      relatedResources,
      relatedForms,
    },
  });
});

export const createFolkForm = asyncHandler(async (req, res) => {
  const {
    title,
    region,
    originPlace,
    category,
    difficulty,
    summary,
    originHistory,
    culturalSignificance,
    instruments,
    costumesAndProps,
    rhythmAndTempo,
    stageFormation,
    rehearsalTips,
    estimatedPrepWeeks,
    idealGroupSize,
    accentColor,
    featured,
  } = req.body;

  if (!title || !region || !originPlace || !category || !summary) {
    throw createHttpError(
      400,
      'Title, region, originPlace, category, and summary are required'
    );
  }

  const baseSlug = slugify(title);
  const existing = await FolkForm.findOne({ slug: baseSlug });
  const slug = existing ? `${baseSlug}-${Date.now().toString().slice(-4)}` : baseSlug;

  const created = await FolkForm.create({
    title,
    slug,
    region,
    originPlace,
    category,
    difficulty: difficulty || 'Beginner',
    summary,
    originHistory: originHistory || summary,
    culturalSignificance:
      culturalSignificance ||
      'Preserved by local communities and passed down through seasonal and celebratory gatherings.',
    instruments: parseStringList(instruments),
    costumesAndProps: parseStringList(costumesAndProps),
    rhythmAndTempo: rhythmAndTempo || '',
    stageFormation: stageFormation || '',
    rehearsalTips: parseStringList(rehearsalTips),
    estimatedPrepWeeks: Number(estimatedPrepWeeks) || 4,
    idealGroupSize: idealGroupSize || '4-12 performers',
    accentColor: accentColor || '#B84A2E',
    featured: Boolean(featured),
  });

  res.status(201).json({
    success: true,
    data: created,
  });
});
