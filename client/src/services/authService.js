import { apiClient } from './apiClient';

export const authService = {
  checkEmail: (email) =>
    apiClient.get(`/auth/check-email?email=${encodeURIComponent(email)}`),
  register: (payload) => apiClient.post('/auth/register', payload),
  login: (payload) => apiClient.post('/auth/login', payload),
  logout: () => apiClient.post('/auth/logout', {}),
  getMe: () => apiClient.get('/auth/me'),
};
