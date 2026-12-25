import { apiClient } from './apiClient';

export const adminService = {
  getOverview: () => apiClient.get('/admin/overview'),
  getAnalytics: () => apiClient.get('/admin/analytics').then((r) => r.data),
  listUsers: (params = {}) => {
    const query = new URLSearchParams();
    if (params.search) query.set('search', params.search);
    if (params.role && params.role !== 'All') query.set('role', params.role);
    const qs = query.toString();
    return apiClient.get(`/admin/users${qs ? `?${qs}` : ''}`);
  },
  updateUser: (id, payload) => apiClient.patch(`/admin/users/${id}`, payload),
  deleteUser: (id) => apiClient.delete(`/admin/users/${id}`),
  deleteFolkForm: (id) => apiClient.delete(`/admin/folk-forms/${id}`),
  createGuide: (payload) => apiClient.post('/admin/guides', payload),
  deleteGuide: (id) => apiClient.delete(`/admin/guides/${id}`),
};
