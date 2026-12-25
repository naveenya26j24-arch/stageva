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

export const folkFormService = {
  async list(filters = {}) {
    const res = await apiClient.get(`/folk-forms${buildQuery(filters)}`);
    return res.data;
  },

  async getByIdentifier(identifier) {
    const res = await apiClient.get(`/folk-forms/${identifier}`);
    return res.data;
  },

  async create(payload) {
    const res = await apiClient.post('/folk-forms', payload);
    return res.data;
  },
};
