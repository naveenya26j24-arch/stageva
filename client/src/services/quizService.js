import { apiClient } from './apiClient';

export const quizService = {
  getQuestions: (category = 'All') => {
    const qs = category && category !== 'All' ? `?category=${encodeURIComponent(category)}` : '';
    return apiClient.get(`/quiz${qs}`);
  },
  submitAnswers: (answers) => apiClient.post('/quiz/submit', { answers }).then((r) => r.data),
};
