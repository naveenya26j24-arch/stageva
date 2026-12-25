import { apiClient } from './apiClient';

export const folkFormService = {
  list: (params = {}) => {
    const query = new URLSearchParams();
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '' && value !== 'All') {
        query.set(key, String(value));
      }
    });
    const qs = query.toString();
    return apiClient.get(`/folk-forms${qs ? `?${qs}` : ''}`).then((r) => r.data);
  },
  listPaged: (params = {}) => {
    const query = new URLSearchParams();
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '' && value !== 'All') {
        query.set(key, String(value));
      }
    });
    const qs = query.toString();
    return apiClient.get(`/folk-forms${qs ? `?${qs}` : ''}`);
  },
  getCategories: () => apiClient.get('/folk-forms/categories').then((r) => r.data),
  getSuggestions: (q) =>
    apiClient
      .get(`/folk-forms/suggestions?q=${encodeURIComponent(q)}`)
      .then((r) => r.data),
  getByIdentifier: (identifier) =>
    apiClient.get(`/folk-forms/${encodeURIComponent(identifier)}`).then((r) => r.data),
  create: (payload) => apiClient.post('/folk-forms', payload).then((r) => r.data),
};
