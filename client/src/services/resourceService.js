import { apiClient } from './apiClient';

export const resourceService = {
  async listGuides(filters = {}) {
    const searchParams = new URLSearchParams();
    Object.entries(filters).forEach(([key, value]) => {
      if (value && value !== 'All') {
        searchParams.set(key, String(value));
      }
    });
    const qs = searchParams.toString();
    const res = await apiClient.get(`/resources/guides${qs ? `?${qs}` : ''}`);
    return res.data;
  },

  async getStats() {
    const res = await apiClient.get('/resources/stats');
    return res.data;
  },
};
