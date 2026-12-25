import { apiClient } from './apiClient';

const MEMORY_CACHE = new Map();
const PRELOADED_URLS = new Set();

export function preloadGalleryImages(images = []) {
  if (typeof Image === 'undefined') return;
  images.forEach((item) => {
    if (item.imageUrl && !PRELOADED_URLS.has(item.imageUrl)) {
      PRELOADED_URLS.add(item.imageUrl);
      const img = new Image();
      img.src = item.imageUrl;
    }
  });
}

export const galleryService = {
  async list(params = {}) {
    const query = new URLSearchParams();
    if (params.category && params.category !== 'All') {
      query.set('category', params.category);
    }
    if (params.search && params.search.trim()) {
      query.set('search', params.search.trim());
    }
    const qs = query.toString();
    const cacheKey = `gallery:${qs}`;

    if (MEMORY_CACHE.has(cacheKey)) {
      return MEMORY_CACHE.get(cacheKey);
    }

    const res = await apiClient.get(`/gallery${qs ? `?${qs}` : ''}`);
    MEMORY_CACHE.set(cacheKey, res.data);
    preloadGalleryImages(res.data || []);
    return res.data;
  },
};
