import { apiClient } from './apiClient';

export const notificationService = {
  getReminders: () => apiClient.get('/notifications/reminders').then((r) => r.data),
};
