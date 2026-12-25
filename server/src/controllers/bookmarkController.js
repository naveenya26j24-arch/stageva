import { Bookmark } from '../models/Bookmark.js';
import { asyncHandler } from '../middleware/errorHandler.js';
import { createHttpError, requireValidObjectId } from '../middleware/validateRequest.js';

export const getBookmarks = asyncHandler(async (req, res) => {
  const { itemType } = req.query;
  const query = { user: req.user._id };

  if (itemType && itemType !== 'All') {
    query.itemType = itemType;
  }

  const bookmarks = await Bookmark.find(query).sort({ createdAt: -1 }).lean();
  res.json({
    success: true,
    count: bookmarks.length,
    data: bookmarks,
  });
});

export const createBookmark = asyncHandler(async (req, res) => {
  const itemType = String(req.body.itemType || '').trim();
  const itemId = String(req.body.itemId || '').trim();
  const title = String(req.body.title || '').trim();
  const routePath = String(req.body.routePath || '').trim();

  if (!['performance', 'article', 'video'].includes(itemType)) {
    throw createHttpError(400, 'Bookmark itemType must be performance, article, or video');
  }
  if (!itemId || !title || !routePath) {
    throw createHttpError(400, 'itemId, title, and routePath are required');
  }

  const existing = await Bookmark.findOne({
    user: req.user._id,
    itemType,
    itemId,
  });
  if (existing) {
    throw createHttpError(409, 'This item is already in your bookmarks');
  }

  const created = await Bookmark.create({
    user: req.user._id,
    itemType,
    itemId,
    title,
    subtitle: String(req.body.subtitle || '').trim(),
    category: String(req.body.category || '').trim(),
    routePath,
  });

  res.status(201).json({
    success: true,
    message: 'Saved to your Stageva bookmarks',
    data: created,
  });
});

export const removeBookmarkById = asyncHandler(async (req, res) => {
  requireValidObjectId(req.params.id, 'bookmark ID');
  const deleted = await Bookmark.findOneAndDelete({
    _id: req.params.id,
    user: req.user._id,
  });

  if (!deleted) {
    throw createHttpError(404, 'Bookmark not found');
  }

  res.json({
    success: true,
    message: 'Removed from bookmarks',
  });
});

export const removeBookmarkByTarget = asyncHandler(async (req, res) => {
  const { itemType, itemId } = req.params;
  const deleted = await Bookmark.findOneAndDelete({
    user: req.user._id,
    itemType,
    itemId,
  });

  if (!deleted) {
    throw createHttpError(404, 'Bookmark not found');
  }

  res.json({
    success: true,
    message: 'Removed from bookmarks',
  });
});
