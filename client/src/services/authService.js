import { apiClient } from './apiClient';

export const authService = {
  checkEmail: (email) =>
    apiClient.get(`/auth/check-email?email=${encodeURIComponent(email)}`),
  register: (payload) => apiClient.post('/auth/register', payload),
};
