import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Clock, CheckCircle2, Send, Loader2 } from 'lucide-react';
import axiosClient from '../api/axiosClient';
import { useToast } from '../context/ToastContext';

export default function QuizAttemptPage() {
  const { quizId } = useParams();
  const navigate = useNavigate();
  const { addToast } = useToast();

  const [quiz, setQuiz] = useState(null);
  const [answers, setAnswers] = useState({});
  const [secondsLeft, setSecondsLeft] = useState(600);
  const [initialSeconds, setInitialSeconds] = useState(600);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const loadQuiz = async () => {
      try {
        const { data } = await axiosClient.get(`/quizzes/${quizId}`);
        setQuiz(data.quiz);
        const totalSec = (data.quiz.timeLimitMinutes || 10) * 60;
        setSecondsLeft(totalSec);
        setInitialSeconds(totalSec);
      } catch {
        addToast('Failed to load quiz', 'error');
      } finally {
        setLoading(false);
      }
    };
    loadQuiz();
  }, [quizId]);

  useEffect(() => {
    if (!quiz || submitting) return;
    const timer = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          handleSubmit();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [quiz, submitting]);

  const setAnswer = (questionId, value) => {
    setAnswers((prev) => ({ ...prev, [questionId]: value }));
  };

  const handleSubmit = async () => {
    if (submitting || !quiz) return;
    setSubmitting(true);
    try {
      const formatted = quiz.questions.map((q) => ({
        questionId: q._id,
        userAnswer: answers[q._id] || '',
      }));
      const timeTakenSeconds = Math.max(1, initialSeconds - secondsLeft);
      const { data } = await axiosClient.post(`/quizzes/${quizId}/submit`, {
        answers: formatted,
        timeTakenSeconds,
      });
      addToast('Quiz submitted!', 'success');
      navigate(`/quiz-results/${data.attempt._id}`);
    } catch (err) {
      addToast(err.response?.data?.message || 'Submission failed', 'error');
      setSubmitting(false);
    }
  };

  if (loading) {
    return <div className="max-w-4xl mx-auto p-12 text-center text-slate-500">Loading quiz...</div>;
  }

  if (!quiz) {
    return <div className="max-w-4xl mx-auto p-12 text-center text-rose-500">Quiz not found.</div>;
  }

  const mins = Math.floor(secondsLeft / 60);
  const secs = String(secondsLeft % 60).padStart(2, '0');

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      {/* Sticky Timer Bar */}
      <div className="sticky top-20 z-30 glass-card rounded-2xl p-4 flex items-center justify-between shadow-md">
        <div>
          <h1 className="font-display font-bold text-lg sm:text-xl">{quiz.title}</h1>
          <p className="text-xs text-slate-500">
            {quiz.questions.length} Questions • Difficulty: <span className="capitalize">{quiz.difficulty}</span>
          </p>
        </div>
        <div
          className={`flex items-center gap-2 px-4 py-2 rounded-xl font-mono font-bold text-sm ${
            secondsLeft < 60
              ? 'bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-300'
              : 'bg-indigo-50 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300'
          }`}
        >
          <Clock className="w-4 h-4" />
          <span>{mins}:{secs}</span>
        </div>
      </div>

      {/* Questions */}
      <div className="space-y-5">
        {quiz.questions.map((q, idx) => (
          <div key={q._id} className="glass-card rounded-2xl p-6 space-y-4">
            <div className="flex items-start justify-between gap-3">
              <h3 className="font-semibold text-base text-slate-900 dark:text-white">
                <span className="text-indigo-600 mr-2">Q{idx + 1}.</span>
                {q.questionText}
              </h3>
              <span className="px-2.5 py-0.5 rounded-full text-xs font-medium bg-slate-100 dark:bg-slate-800 uppercase shrink-0">
                {q.type.replace('_', ' ')}
              </span>
            </div>

            {q.type === 'short_answer' ? (
              <textarea
                rows={3}
                value={answers[q._id] || ''}
                onChange={(e) => setAnswer(q._id, e.target.value)}
                placeholder="Type your concise answer here..."
                className="w-full px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm outline-none focus:ring-2 focus:ring-indigo-500"
              />
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {q.options.map((opt) => {
                  const selected = answers[q._id] === opt;
                  return (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => setAnswer(q._id, opt)}
                      className={`p-3.5 rounded-xl border text-left text-sm font-medium transition-all flex items-center justify-between ${
                        selected
                          ? 'border-indigo-600 bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300'
                          : 'border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800/60'
                      }`}
                    >
                      <span>{opt}</span>
                      {selected && <CheckCircle2 className="w-4 h-4 text-indigo-600 shrink-0" />}
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        ))}
      </div>

      <div className="flex justify-end">
        <button
          onClick={handleSubmit}
          disabled={submitting}
          className="px-7 py-3.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white font-semibold flex items-center gap-2 shadow-lg shadow-indigo-500/20"
        >
          {submitting ? <Loader2 className="w-5 h-5 animate-spin" /> : <Send className="w-5 h-5" />}
          <span>{submitting ? 'Evaluating...' : 'Submit Quiz'}</span>
        </button>
      </div>
    </div>
  );
}
