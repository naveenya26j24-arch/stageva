const API_BASE = import.meta.env.VITE_API_BASE_URL || '/api';

async function request(endpoint, options = {}) {
  const response = await fetch(`${API_BASE}${endpoint}`, {
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
    ...options,
  });

  const payload = await response.json().catch(() => ({}));

  if (!response.ok) {
    const error = new Error(payload.message || `Request failed (${response.status})`);
    error.status = response.status;
    throw error;
  }

  return payload;
}

function toQueryString(params = {}) {
  const searchParams = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '' && value !== 'All') {
      searchParams.set(key, String(value));
    }
  });
  const query = searchParams.toString();
  return query ? `?${query}` : '';
}

export const stagevaApi = {
  getHealth: () => request('/health'),
  getOverview: () => request('/overview'),

  getFolkForms: (params = {}) => request(`/folk-forms${toQueryString(params)}`),
  getFolkForm: (identifier) => request(`/folk-forms/${encodeURIComponent(identifier)}`),
  createFolkForm: (data) =>
    request('/folk-forms', { method: 'POST', body: JSON.stringify(data) }),

  getPlans: (params = {}) => request(`/plans${toQueryString(params)}`),
  getPlan: (id) => request(`/plans/${id}`),
  createPlan: (data) =>
    request('/plans', { method: 'POST', body: JSON.stringify(data) }),
  updatePlan: (id, data) =>
    request(`/plans/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  deletePlan: (id) => request(`/plans/${id}`, { method: 'DELETE' }),

  addChecklistItem: (planId, data) =>
    request(`/plans/${planId}/checklist`, { method: 'POST', body: JSON.stringify(data) }),
  toggleChecklistItem: (planId, itemId, data) =>
    request(`/plans/${planId}/checklist/${itemId}`, {
      method: 'PATCH',
      body: JSON.stringify(data),
    }),
  removeChecklistItem: (planId, itemId) =>
    request(`/plans/${planId}/checklist/${itemId}`, { method: 'DELETE' }),

  addRehearsal: (planId, data) =>
    request(`/plans/${planId}/rehearsals`, { method: 'POST', body: JSON.stringify(data) }),
  removeRehearsal: (planId, sessionId) =>
    request(`/plans/${planId}/rehearsals/${sessionId}`, { method: 'DELETE' }),

  getResources: (params = {}) => request(`/resources${toQueryString(params)}`),
  createResource: (data) =>
    request('/resources', { method: 'POST', body: JSON.stringify(data) }),
};
