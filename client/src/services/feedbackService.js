import { apiClient } from './apiClient';

export const feedbackService = {
  submit: (payload) => apiClient.post('/feedback', payload).then((r) => r.data),
  list: (status = 'All') => {
    const qs = status && status !== 'All' ? `?status=${encodeURIComponent(status)}` : '';
    return apiClient.get(`/feedback${qs}`).then((r) => r.data);
  },
  updateStatus: (id, payload) => apiClient.patch(`/feedback/${id}`, payload).then((r) => r.data),
  remove: (id) => apiClient.delete(`/feedback/${id}`),
};
