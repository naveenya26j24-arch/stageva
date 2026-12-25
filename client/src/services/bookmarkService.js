import { apiClient } from './apiClient';

export const bookmarkService = {
  list: (itemType = 'All') => {
    const qs = itemType && itemType !== 'All' ? `?itemType=${encodeURIComponent(itemType)}` : '';
    return apiClient.get(`/bookmarks${qs}`).then((r) => r.data);
  },
  add: (payload) => apiClient.post('/bookmarks', payload).then((r) => r.data),
  removeById: (id) => apiClient.delete(`/bookmarks/${id}`),
  removeByTarget: (itemType, itemId) =>
    apiClient.delete(`/bookmarks/target/${encodeURIComponent(itemType)}/${encodeURIComponent(itemId)}`),
};
