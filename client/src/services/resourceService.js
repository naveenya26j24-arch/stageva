import { apiClient } from './apiClient';

function fetchGuides(params = {}) {
  const query = new URLSearchParams();
  if (params.category && params.category !== 'All') {
    query.set('category', params.category);
  }
  if (params.search && params.search.trim()) {
    query.set('search', params.search.trim());
  }
  const qs = query.toString();
  return apiClient.get(`/resources/guides${qs ? `?${qs}` : ''}`).then((r) => r.data);
}

export const resourceService = {
  getStats: () => apiClient.get('/resources/stats').then((r) => r.data),
  getDashboard: () => apiClient.get('/resources/dashboard').then((r) => r.data),
  getGuides: fetchGuides,
  listGuides: fetchGuides,
  getGuide: (identifier) =>
    apiClient.get(`/resources/guides/${encodeURIComponent(identifier)}`).then((r) => r.data),
};
