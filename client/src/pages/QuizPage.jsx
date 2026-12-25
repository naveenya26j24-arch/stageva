import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Award,
  CheckCircle2,
  HelpCircle,
  RotateCcw,
  XCircle,
  ArrowRight,
  ArrowLeft,
} from 'lucide-react';
import { quizService } from '../services/quizService';
import { Card } from '../components/common/Card';
import { Badge } from '../components/common/Badge';
import { Button } from '../components/common/Button';
import { LoadingSpinner } from '../components/common/LoadingSpinner';
import './QuizPage.css';

export function QuizPage({ showToast }) {
  const [questions, setQuestions] = useState([]);
  const [categories, setCategories] = useState([]);
  const [category, setCategory] = useState('All');
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState({});
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  async function loadQuiz(selectedCategory = category) {
    setLoading(true);
    setError('');
    setResult(null);
    setAnswers({});
    setCurrentIndex(0);
    try {
      const res = await quizService.getQuestions(selectedCategory);
      setQuestions(res.data || []);
      if (res.categories) setCategories(res.categories);
    } catch (err) {
      setError(err.message || 'Unable to load quiz questions.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadQuiz(category);
  }, [category]);

  function selectOption(questionId, optionIndex) {
    setAnswers((prev) => ({ ...prev, [questionId]: optionIndex }));
  }

  async function handleSubmitQuiz() {
    const payload = questions.map((q) => ({
      questionId: q._id,
      selectedIndex: answers[q._id] ?? -1,
    }));

    setSubmitting(true);
    setError('');
    try {
      const scored = await quizService.submitAnswers(payload);
      setResult(scored);
      if (showToast) {
        showToast(`Quiz scored: ${scored.score}/${scored.total} (${scored.percentage}%)`, 'success');
      }
    } catch (err) {
      setError(err.message || 'Unable to submit quiz.');
    } finally {
      setSubmitting(false);
    }
  }

  const answeredCount = Object.keys(answers).length;
  const currentQuestion = questions[currentIndex];
  const progressPercent =
    questions.length > 0 ? Math.round(((currentIndex + 1) / questions.length) * 100) : 0;

  return (
    <div className="container page-section stack-lg">
      <div className="page-header" style={{ marginBottom: 0 }}>
        <div>
          <span className="page-eyebrow">
            <HelpCircle size={14} /> Interactive Assessment
          </span>
          <h1 className="page-title">Indian Folk Knowledge Quiz</h1>
          <p className="page-subtitle">
            Test your understanding of traditional folk forms, instruments, regions, and stage
            props with instant explanations.
          </p>
        </div>

        <Link to="/guides">
          <Button variant="outline">Back to Learning Hub</Button>
        </Link>
      </div>

      <div className="quiz-shell stack-md" style={{ width: '100%' }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            {['All', ...categories].map((cat) => (
              <Button
                key={cat}
                size="sm"
                variant={category === cat ? 'primary' : 'outline'}
                onClick={() => setCategory(cat)}
              >
                {cat}
              </Button>
            ))}
          </div>
          {result ? (
            <Button variant="secondary" size="sm" onClick={() => loadQuiz(category)}>
              <RotateCcw size={14} />
              <span>Retake Quiz</span>
            </Button>
          ) : null}
        </div>

        {error ? <div className="error-banner">{error}</div> : null}

        {loading ? (
          <LoadingSpinner label="Preparing folk culture quiz..." />
        ) : result ? (
          <Card accentColor="#226b48">
            <div style={{ padding: 26 }} className="stack-lg">
              <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <Award size={32} color="var(--brand-accent)" />
                  <div>
                    <h2 style={{ fontSize: '1.65rem' }}>
                      Score: {result.score} / {result.total} ({result.percentage}%)
                    </h2>
                    <p style={{ color: 'var(--text-secondary)' }}>
                      {result.percentage >= 75
                        ? 'Outstanding cultural mastery!'
                        : 'Great effort — review the explanations below to sharpen your folk knowledge.'}
                    </p>
                  </div>
                </div>
                <Button variant="primary" onClick={() => loadQuiz(category)}>
                  <RotateCcw size={15} />
                  <span>Try Again</span>
                </Button>
              </div>

              <div className="stack-md">
                {result.results.map((item, idx) => (
                  <div
                    key={item.questionId}
                    className={`quiz-result-item ${
                      item.isCorrect ? 'quiz-result-item--correct' : 'quiz-result-item--wrong'
                    }`}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', gap: 10 }}>
                      <strong>
                        Q{idx + 1}. {item.question}
                      </strong>
                      <Badge variant={item.isCorrect ? 'success' : 'danger'}>
                        {item.isCorrect ? (
                          <>
                            <CheckCircle2 size={13} /> Correct
                          </>
                        ) : (
                          <>
                            <XCircle size={13} /> Incorrect
                          </>
                        )}
                      </Badge>
                    </div>
                    <div style={{ fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
                      Your answer:{' '}
                      <strong>
                        {item.selectedIndex >= 0
                          ? item.options[item.selectedIndex]
                          : 'No option selected'}
                      </strong>
                      {!item.isCorrect ? (
                        <>
                          {' · '}Correct answer:{' '}
                          <strong style={{ color: 'var(--success)' }}>
                            {item.options[item.correctIndex]}
                          </strong>
                        </>
                      ) : null}
                    </div>
                    <p style={{ fontSize: '0.88rem', color: 'var(--text-muted)' }}>
                      {item.explanation}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </Card>
        ) : currentQuestion ? (
          <Card accentColor="#b8432b">
            <div style={{ padding: 26 }} className="stack-lg">
              <div className="stack-sm">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.85rem' }}>
                  <span>
                    Question <strong>{currentIndex + 1}</strong> of {questions.length}
                  </span>
                  <Badge variant="info">{currentQuestion.category}</Badge>
                </div>
                <div className="quiz-progress-bar">
                  <div className="quiz-progress-fill" style={{ width: `${progressPercent}%` }} />
                </div>
              </div>

              <h2 style={{ fontSize: '1.45rem' }}>{currentQuestion.question}</h2>

              <div className="quiz-options">
                {currentQuestion.options.map((option, optIdx) => {
                  const isSelected = answers[currentQuestion._id] === optIdx;
                  const letter = String.fromCharCode(65 + optIdx);
                  return (
                    <button
                      key={option}
                      type="button"
                      className={`quiz-option ${isSelected ? 'quiz-option--selected' : ''}`}
                      onClick={() => selectOption(currentQuestion._id, optIdx)}
                    >
                      <span className="quiz-option__letter">{letter}</span>
                      <span>{option}</span>
                    </button>
                  );
                })}
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, paddingTop: 10, borderTop: '1px solid var(--border-light)' }}>
                <Button
                  variant="outline"
                  disabled={currentIndex === 0}
                  onClick={() => setCurrentIndex((i) => Math.max(0, i - 1))}
                >
                  <ArrowLeft size={15} />
                  <span>Previous</span>
                </Button>

                <span style={{ fontSize: '0.84rem', color: 'var(--text-muted)' }}>
                  {answeredCount}/{questions.length} answered
                </span>

                {currentIndex < questions.length - 1 ? (
                  <Button
                    variant="primary"
                    onClick={() => setCurrentIndex((i) => Math.min(questions.length - 1, i + 1))}
                  >
                    <span>Next</span>
                    <ArrowRight size={15} />
                  </Button>
                ) : (
                  <Button
                    variant="primary"
                    disabled={submitting || answeredCount === 0}
                    onClick={handleSubmitQuiz}
                  >
                    <Award size={16} />
                    <span>{submitting ? 'Scoring...' : 'Submit Quiz'}</span>
                  </Button>
                )}
              </div>
            </div>
          </Card>
        ) : (
          <Card>
            <div style={{ padding: 24 }}>No quiz questions available in this category yet.</div>
          </Card>
        )}
      </div>
    </div>
  );
}
