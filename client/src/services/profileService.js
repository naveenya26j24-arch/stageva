import { apiClient } from './apiClient';

export const profileService = {
  getProfile: () => apiClient.get('/profile'),
  updateProfile: (payload) => apiClient.put('/profile', payload),
  changePassword: (payload) => apiClient.put('/profile/password', payload),
  uploadAvatar: (file) => {
    const formData = new FormData();
    formData.append('avatar', file);
    return apiClient.post('/profile/avatar', formData);
  },
};
