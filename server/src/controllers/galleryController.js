import { GalleryImage } from '../models/GalleryImage.js';
import { asyncHandler } from '../middleware/errorHandler.js';

export const getGalleryImages = asyncHandler(async (req, res) => {
  const { category, search } = req.query;
  const query = {};

  if (category && category !== 'All') {
    query.category = category;
  }
  if (search && search.trim()) {
    const regex = new RegExp(search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    query.$or = [
      { title: regex },
      { state: regex },
      { region: regex },
      { caption: regex },
      { attribution: regex },
    ];
  }

  const [images, categories] = await Promise.all([
    GalleryImage.find(query).sort({ category: 1, title: 1 }).lean(),
    GalleryImage.distinct('category'),
  ]);

  res.set('Cache-Control', 'public, max-age=300');
  res.json({
    success: true,
    count: images.length,
    categories: categories.sort(),
    data: images,
  });
});
