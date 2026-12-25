import mongoose from 'mongoose';
import { FolkVideo } from '../models/FolkVideo.js';
import { asyncHandler } from '../middleware/errorHandler.js';
import { createHttpError } from '../middleware/validateRequest.js';

export const getVideos = asyncHandler(async (req, res) => {
  const { category, search } = req.query;
  const query = {};

  if (category && category !== 'All') {
    query.category = category;
  }
  if (search && search.trim()) {
    const regex = new RegExp(search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    query.$or = [{ title: regex }, { description: regex }, { region: regex }];
  }

  const videos = await FolkVideo.find(query).sort({ title: 1 }).lean();
  res.json({
    success: true,
    count: videos.length,
    data: videos,
  });
});

export const getVideoByIdOrSlug = asyncHandler(async (req, res) => {
  const { identifier } = req.params;
  const filter = mongoose.Types.ObjectId.isValid(identifier)
    ? { $or: [{ _id: identifier }, { slug: identifier.toLowerCase() }] }
    : { slug: identifier.toLowerCase() };

  const video = await FolkVideo.findOne(filter).lean();
  if (!video) {
    throw createHttpError(404, 'Video resource not found');
  }

  const relatedVideos = await FolkVideo.find({
    _id: { $ne: video._id },
    category: video.category,
  })
    .limit(3)
    .lean();

  res.json({
    success: true,
    data: {
      ...video,
      relatedVideos,
    },
  });
});
