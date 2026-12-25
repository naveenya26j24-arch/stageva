import { apiClient } from './apiClient';

function buildQuery(params = {}) {
  const searchParams = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '' && value !== 'All') {
      searchParams.set(key, String(value));
    }
  });
  const qs = searchParams.toString();
  return qs ? `?${qs}` : '';
}

export const planService = {
  async list(filters = {}) {
    const res = await apiClient.get(`/plans${buildQuery(filters)}`);
    return res.data;
  },

  async getById(id) {
    const res = await apiClient.get(`/plans/${id}`);
    return res.data;
  },

  async create(payload) {
    const res = await apiClient.post('/plans', payload);
    return res.data;
  },

  async update(id, payload) {
    const res = await apiClient.patch(`/plans/${id}`, payload);
    return res.data;
  },

  async remove(id) {
    return apiClient.delete(`/plans/${id}`);
  },

  async addChecklistItem(planId, item) {
    const res = await apiClient.post(`/plans/${planId}/checklist`, item);
    return res.data;
  },

  async toggleChecklistItem(planId, itemId, completedOrUpdates) {
    const body =
      typeof completedOrUpdates === 'boolean'
        ? { completed: completedOrUpdates }
        : completedOrUpdates;
    const res = await apiClient.patch(`/plans/${planId}/checklist/${itemId}`, body);
    return res.data;
  },

  async removeChecklistItem(planId, itemId) {
    const res = await apiClient.delete(`/plans/${planId}/checklist/${itemId}`);
    return res.data;
  },

  async addRehearsal(planId, session) {
    const res = await apiClient.post(`/plans/${planId}/rehearsals`, session);
    return res.data;
  },

  async removeRehearsal(planId, sessionId) {
    const res = await apiClient.delete(`/plans/${planId}/rehearsals/${sessionId}`);
    return res.data;
  },
};
