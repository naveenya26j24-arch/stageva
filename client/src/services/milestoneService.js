import { apiClient } from './apiClient';

export const milestoneService = {
  getDashboard: () => apiClient.get('/milestones/dashboard').then((r) => r.data),
  create: (payload) => apiClient.post('/milestones', payload).then((r) => r.data),
  update: (id, payload) => apiClient.patch(`/milestones/${id}`, payload).then((r) => r.data),
  remove: (id) => apiClient.delete(`/milestones/${id}`),
};
