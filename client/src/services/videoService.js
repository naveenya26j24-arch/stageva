import { apiClient } from './apiClient';

export const videoService = {
  list: (params = {}) => {
    const query = new URLSearchParams();
    if (params.category && params.category !== 'All') {
      query.set('category', params.category);
    }
    if (params.search && params.search.trim()) {
      query.set('search', params.search.trim());
    }
    const qs = query.toString();
    return apiClient.get(`/videos${qs ? `?${qs}` : ''}`).then((r) => r.data);
  },
  getByIdentifier: (identifier) =>
    apiClient.get(`/videos/${encodeURIComponent(identifier)}`).then((r) => r.data),
};
