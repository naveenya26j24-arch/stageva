import mongoose from 'mongoose';
import { FolkForm, toSlug } from '../models/FolkForm.js';
import { asyncHandler } from '../middleware/errorHandler.js';

function escapeRegex(value = '') {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export const getFolkForms = asyncHandler(async (req, res) => {
  const { search, region, category, difficulty, featured } = req.query;
  const query = {};

  if (region && region !== 'All') {
    query.region = region;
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
    const pattern = new RegExp(escapeRegex(search.trim()), 'i');
    query.$or = [
      { title: pattern },
      { originPlace: pattern },
      { region: pattern },
      { summary: pattern },
      { instruments: pattern },
    ];
  }

  const [items, regions, categories] = await Promise.all([
    FolkForm.find(query).sort({ featured: -1, title: 1 }).lean(),
    FolkForm.distinct('region'),
    FolkForm.distinct('category'),
  ]);

  res.json({
    success: true,
    total: items.length,
    filters: {
      regions: regions.sort(),
      categories: categories.sort(),
      difficulties: ['Beginner', 'Intermediate', 'Advanced'],
    },
    data: items,
  });
});

export const getFolkFormBySlugOrId = asyncHandler(async (req, res) => {
  const { identifier } = req.params;
  const filter = mongoose.Types.ObjectId.isValid(identifier)
    ? { $or: [{ _id: identifier }, { slug: identifier }] }
    : { slug: identifier.toLowerCase() };

  const folkForm = await FolkForm.findOne(filter).lean();

  if (!folkForm) {
    return res.status(404).json({
      success: false,
      message: 'Folk performance form not found',
    });
  }

  return res.json({
    success: true,
    data: folkForm,
  });
});

export const createFolkForm = asyncHandler(async (req, res) => {
  const payload = { ...req.body };
  if (!payload.slug && payload.title) {
    payload.slug = toSlug(payload.title);
  }

  const created = await FolkForm.create(payload);
  res.status(201).json({
    success: true,
    message: 'Folk performance form added to library',
    data: created,
  });
});

export const updateFolkForm = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const updated = await FolkForm.findByIdAndUpdate(id, req.body, {
    new: true,
    runValidators: true,
  });

  if (!updated) {
    return res.status(404).json({
      success: false,
      message: 'Folk performance form not found',
    });
  }

  return res.json({
    success: true,
    message: 'Folk performance form updated',
    data: updated,
  });
});

export const deleteFolkForm = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const deleted = await FolkForm.findByIdAndDelete(id);

  if (!deleted) {
    return res.status(404).json({
      success: false,
      message: 'Folk performance form not found',
    });
  }

  return res.json({
    success: true,
    message: 'Folk performance form removed',
  });
});
