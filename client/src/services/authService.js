import { apiClient } from './apiClient';

export const authService = {
  checkEmail: (email) =>
    apiClient.get(`/auth/check-email?email=${encodeURIComponent(email)}`),
  register: (payload) => apiClient.post('/auth/register', payload),
  login: (payload) => apiClient.post('/auth/login', payload),
  logout: () => apiClient.post('/auth/logout', {}),
  getMe: () => apiClient.get('/auth/me'),
  forgotPassword: (email) => apiClient.post('/auth/forgot-password', { email }),
  verifyResetToken: (token) =>
    apiClient.get(`/auth/reset-password/${encodeURIComponent(token)}`),
  resetPassword: (token, payload) =>
    apiClient.post(`/auth/reset-password/${encodeURIComponent(token)}`, payload),
};
