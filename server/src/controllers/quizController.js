import { QuizQuestion } from '../models/QuizQuestion.js';
import { asyncHandler } from '../middleware/errorHandler.js';
import { createHttpError } from '../middleware/validateRequest.js';

export const getQuizQuestions = asyncHandler(async (req, res) => {
  const { category } = req.query;
  const query = {};
  if (category && category !== 'All') {
    query.category = category;
  }

  const [questions, categories] = await Promise.all([
    QuizQuestion.find(query)
      .select('-correctIndex -explanation')
      .sort({ createdAt: 1, _id: 1 })
      .lean(),
    QuizQuestion.distinct('category'),
  ]);

  res.json({
    success: true,
    count: questions.length,
    categories: categories.sort(),
    data: questions,
  });
});

export const submitQuiz = asyncHandler(async (req, res) => {
  const answers = req.body.answers;
  if (!Array.isArray(answers) || answers.length === 0) {
    throw createHttpError(400, 'Please submit at least one quiz answer');
  }

  const questionIds = answers.map((a) => a.questionId).filter(Boolean);
  const questions = await QuizQuestion.find({ _id: { $in: questionIds } }).lean();
  const questionMap = new Map(questions.map((q) => [q._id.toString(), q]));

  let score = 0;
  const results = [];

  for (const item of answers) {
    const q = questionMap.get(String(item.questionId));
    if (!q) continue;

    const selectedIndex = Number(item.selectedIndex);
    const isCorrect = selectedIndex === q.correctIndex;
    if (isCorrect) score += 1;

    results.push({
      questionId: q._id,
      question: q.question,
      options: q.options,
      selectedIndex,
      correctIndex: q.correctIndex,
      isCorrect,
      explanation: q.explanation,
    });
  }

  const total = results.length;
  const percentage = total > 0 ? Math.round((score / total) * 100) : 0;

  res.json({
    success: true,
    data: {
      score,
      total,
      percentage,
      results,
    },
  });
});
