import React, { useCallback, useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import quizService from '../services/quizService';
import LoadingSpinner from '../components/LoadingSpinner';
import Toast from '../components/Toast';
import '../styles/quiz.css';

const formatTime = (s) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;

/* ── Simple confetti burst ── */
function launchConfetti() {
  const container = document.createElement('div');
  container.className = 'confetti-container';
  document.body.appendChild(container);
  const colors = ['#4f46e5', '#7c3aed', '#06b6d4', '#f59e0b', '#10b981', '#ef4444', '#ec4899'];
  for (let i = 0; i < 60; i++) {
    const el = document.createElement('div');
    el.className = 'confetti-piece';
    el.style.setProperty('--x', `${(Math.random() - 0.5) * 600}px`);
    el.style.setProperty('--y', `${-Math.random() * 500 - 200}px`);
    el.style.setProperty('--r', `${Math.random() * 720 - 360}deg`);
    el.style.setProperty('--d', `${0.6 + Math.random() * 0.8}s`);
    el.style.background = colors[Math.floor(Math.random() * colors.length)];
    el.style.left = `${40 + Math.random() * 20}%`;
    container.appendChild(el);
  }
  setTimeout(() => container.remove(), 3000);
}

const Quiz = () => {
  const { quizId } = useParams();
  const quizIdNum = Number.parseInt(quizId, 10);
  const navigate = useNavigate();
  const [quiz, setQuiz] = useState(null);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answers, setAnswers] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState(null);
  const [timeSpent, setTimeSpent] = useState(0);
  const [showReview, setShowReview] = useState(false);

  const fetchQuiz = useCallback(async () => {
    if (!Number.isFinite(quizIdNum)) {
      setQuiz(null);
      setLoading(false);
      return;
    }

    try {
      const data = await quizService.getQuizById(quizIdNum);
      setQuiz(data);
    } catch (error) {
      setToast({ message: 'Erreur lors du chargement du quiz', type: 'error' });
    } finally {
      setLoading(false);
    }
  }, [quizIdNum]);

  useEffect(() => {
    setLoading(true);
    setQuiz(null);
    setCurrentQuestion(0);
    setAnswers({});
    setSubmitted(false);
    setResult(null);
    setTimeSpent(0);

    fetchQuiz();
  }, [fetchQuiz]);

  useEffect(() => {
    if (!submitted) {
      const timer = setInterval(() => setTimeSpent((t) => t + 1), 1000);
      return () => clearInterval(timer);
    }
  }, [submitted]);

  const handleAnswer = (questionId, optionId) => { setAnswers((prev) => ({ ...prev, [questionId]: optionId })); };

  const handleSubmit = async () => {
    try {
      const submissionAnswers = quiz.questions.map((q) => ({ questionId: q.id, selectedOptionId: answers[q.id] }));
      const result = await quizService.submitQuizResponse(quizIdNum, submissionAnswers, timeSpent);
      setResult(result);
      setSubmitted(true);
      if (result.passed) launchConfetti();
      setToast({ message: result.passed ? '🎉 Félicitations, quiz réussi !' : 'Score insuffisant, retentez !', type: result.passed ? 'success' : 'warning' });
    } catch (error) {
      setToast({ message: 'Erreur lors de la soumission', type: 'error' });
    }
  };

  if (loading) return <LoadingSpinner />;
  if (!quiz) return <div className="quiz-empty"><h2>Quiz non trouvé</h2><button className="g-btn g-btn-primary" onClick={() => navigate(-1)}>Retour</button></div>;

  const totalQ = quiz.questions.length;
  const answeredCount = Object.keys(answers).length;

  if (submitted && result) {
    return (
      <div className="quiz-page fade-in-up">
        <div className="quiz-result-card">
          <div className={`qr-badge ${result.passed ? 'qr-pass' : 'qr-fail'}`}>
            {result.passed ? '🎉 Réussi' : '✗ Échoué'}
          </div>
          <div className="qr-score-ring">
            <svg viewBox="0 0 120 120" className="qr-ring-svg">
              <circle cx="60" cy="60" r="52" className="qr-ring-bg" />
              <circle cx="60" cy="60" r="52" className="qr-ring-fill"
                style={{ strokeDasharray: `${(result.percentage / 100) * 327} 327` }} />
            </svg>
            <span className="qr-ring-text">{result.percentage}%</span>
          </div>
          <p className="qr-detail">{result.score}/{result.maxScore} points · Temps: {formatTime(timeSpent)}</p>
          {!result.passed && <p className="qr-hint">Score requis : {quiz.passingScore}%</p>}
          <div className="qr-actions">
            <button className="g-btn" onClick={() => navigate(-1)}>Retour au module</button>
            <button className="g-btn g-btn-primary" onClick={() => setShowReview(!showReview)}>
              {showReview ? 'Masquer la correction' : '📋 Voir la correction'}
            </button>
            {!result.passed && (
              <button className="g-btn g-btn-success" onClick={() => { setSubmitted(false); setResult(null); setAnswers({}); setCurrentQuestion(0); setTimeSpent(0); setShowReview(false); }}>
                🔄 Réessayer
              </button>
            )}
          </div>
        </div>

        {/* Answer review */}
        {showReview && (
          <div className="quiz-review fade-in-up">
            <h2 className="qr-review-title">📋 Correction détaillée</h2>
            {quiz.questions.map((q, idx) => {
              const userAnswer = answers[q.id];
              const correctOption = q.options.find((o) => o.isCorrect);
              const isCorrect = userAnswer === correctOption?.id;
              return (
                <div key={q.id} className={`qr-review-item ${isCorrect ? 'qr-correct' : 'qr-wrong'}`}>
                  <div className="qr-review-header">
                    <span className="qr-review-num">Q{idx + 1}</span>
                    <span className="qr-review-status">{isCorrect ? '✅' : '❌'}</span>
                  </div>
                  <p className="qr-review-question">{q.text}</p>
                  <div className="qr-review-options">
                    {q.options.map((opt) => {
                      let cls = 'qr-opt';
                      if (opt.isCorrect) cls += ' qr-opt-correct';
                      if (opt.id === userAnswer && !opt.isCorrect) cls += ' qr-opt-wrong';
                      if (opt.id === userAnswer) cls += ' qr-opt-selected';
                      return (
                        <div key={opt.id} className={cls}>
                          <span className="qr-opt-marker">
                            {opt.isCorrect ? '✓' : opt.id === userAnswer ? '✗' : '○'}
                          </span>
                          <span>{opt.text}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
      </div>
    );
  }

  const question = quiz.questions[currentQuestion];

  return (
    <div className="quiz-page fade-in-up">
      {/* Header */}
      <div className="quiz-top">
        <div className="qt-info">
          <h1>{quiz.title}</h1>
          <span className="qt-timer">⏱️ {formatTime(timeSpent)}</span>
        </div>
        <div className="qt-progress-bar">
          <div className="qt-progress-fill" style={{ width: `${((currentQuestion + 1) / totalQ) * 100}%` }} />
        </div>
        <div className="qt-meta">
          <span>Question {currentQuestion + 1} / {totalQ}</span>
          <span>{answeredCount}/{totalQ} répondu{answeredCount > 1 ? 'es' : 'e'}</span>
        </div>
      </div>

      {/* Question */}
      {question && (
        <div className="quiz-q-card">
          <h2 className="qq-text">{question.text}</h2>
          <div className="qq-options">
            {question.options.map((option) => {
              const selected = answers[question.id] === option.id;
              return (
                <button key={option.id} className={`qq-option ${selected ? 'selected' : ''}`} onClick={() => handleAnswer(question.id, option.id)}>
                  <span className="qq-radio">{selected ? '●' : '○'}</span>
                  <span>{option.text}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Navigation */}
      <div className="quiz-nav">
        <button className="g-btn" disabled={currentQuestion === 0} onClick={() => setCurrentQuestion((p) => Math.max(0, p - 1))}>
          ← Précédent
        </button>
        {currentQuestion < totalQ - 1 ? (
          <button className="g-btn g-btn-primary" onClick={() => setCurrentQuestion((p) => p + 1)}>
            Suivant →
          </button>
        ) : (
          <button className="g-btn g-btn-success" onClick={handleSubmit} disabled={answeredCount < totalQ}>
            Soumettre ({answeredCount}/{totalQ})
          </button>
        )}
      </div>

      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
    </div>
  );
};

export default Quiz;
