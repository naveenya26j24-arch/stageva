import { apiClient } from './apiClient';

export const calendarService = {
  list: (type = 'All') => {
    const qs = type && type !== 'All' ? `?type=${encodeURIComponent(type)}` : '';
    return apiClient.get(`/calendar${qs}`).then((r) => r.data);
  },
  create: (payload) => apiClient.post('/calendar', payload).then((r) => r.data),
  update: (id, payload) => apiClient.patch(`/calendar/${id}`, payload).then((r) => r.data),
  remove: (id) => apiClient.delete(`/calendar/${id}`),
};
