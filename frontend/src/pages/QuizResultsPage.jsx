import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Award, CheckCircle2, XCircle, ArrowRight, RotateCcw } from 'lucide-react';
import axiosClient from '../api/axiosClient';

export default function QuizResultsPage() {
  const { attemptId } = useParams();
  const [attempt, setAttempt] = useState(null);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        if (attemptId) {
          const { data } = await axiosClient.get(`/quizzes/attempts/${attemptId}`);
          setAttempt(data.attempt);
        } else {
          const { data } = await axiosClient.get('/quizzes/results');
          setHistory(data.attempts || []);
          if (data.attempts?.length > 0) {
            setAttempt(data.attempts[0]);
          }
        }
      } catch {
        // ignore
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [attemptId]);

  if (loading) {
    return <div className="max-w-4xl mx-auto p-12 text-center text-slate-500">Loading results...</div>;
  }

  if (!attempt) {
    return (
      <div className="max-w-4xl mx-auto p-12 text-center space-y-4">
        <p className="text-slate-500">No quiz results found yet.</p>
        <Link to="/quiz-generator" className="inline-block px-5 py-2.5 rounded-xl bg-indigo-600 text-white font-semibold text-sm">
          Generate Your First Quiz
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 space-y-8">
      {/* Score Banner */}
      <div className="glass-card rounded-3xl p-8 flex flex-col md:flex-row items-center justify-between gap-6 bg-gradient-to-br from-indigo-50/70 to-violet-50/70 dark:from-slate-900 dark:to-indigo-950/30">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-2xl bg-indigo-600 text-white flex items-center justify-center shadow-lg">
            <Award className="w-8 h-8" />
          </div>
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
              Quiz Evaluation Report
            </p>
            <h1 className="text-2xl font-display font-bold mt-0.5">{attempt.quizTitle}</h1>
            <p className="text-sm text-slate-500 mt-1">
              Score: <strong>{attempt.score}</strong> / {attempt.totalQuestions} • Time: {attempt.timeTakenSeconds}s
            </p>
          </div>
        </div>

        <div className="text-center md:text-right">
          <div className="text-4xl font-display font-extrabold text-indigo-600 dark:text-indigo-400">
            {attempt.percentage}%
          </div>
          <div className="flex gap-2 mt-3">
            <Link
              to="/quiz-generator"
              className="px-4 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-semibold flex items-center gap-1"
            >
              <RotateCcw className="w-3.5 h-3.5" /> New Quiz
            </Link>
            <Link
              to="/recommendations"
              className="px-4 py-2 rounded-xl bg-indigo-600 text-white text-xs font-semibold flex items-center gap-1"
            >
              Recommendations <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </div>

      {/* Detailed Breakdown */}
      {attempt.answers?.length > 0 && (
        <div className="space-y-4">
          <h2 className="text-xl font-bold">Answer Review &amp; Explanations</h2>
          {attempt.answers.map((ans, idx) => (
            <div key={idx} className="glass-card rounded-2xl p-5 space-y-2">
              <div className="flex items-start justify-between gap-3">
                <p className="font-semibold text-sm sm:text-base">
                  Q{idx + 1}. {ans.questionText}
                </p>
                {ans.isCorrect ? (
                  <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-600 shrink-0">
                    <CheckCircle2 className="w-4 h-4" /> Correct
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 text-xs font-bold text-rose-600 shrink-0">
                    <XCircle className="w-4 h-4" /> Incorrect
                  </span>
                )}
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs sm:text-sm pt-1">
                <p>
                  <span className="text-slate-500">Your Answer:</span>{' '}
                  <strong className={ans.isCorrect ? 'text-emerald-600' : 'text-rose-600'}>{ans.userAnswer}</strong>
                </p>
                <p>
                  <span className="text-slate-500">Correct Answer:</span>{' '}
                  <strong className="text-emerald-600">{ans.correctAnswer}</strong>
                </p>
              </div>
              {ans.explanation && (
                <p className="text-xs text-slate-600 dark:text-slate-400 bg-slate-50 dark:bg-slate-900/70 p-3 rounded-xl mt-2">
                  <strong>Explanation:</strong> {ans.explanation}
                </p>
              )}
            </div>
          ))}
        </div>
      )}

      {/* History Table if viewing /quiz-results */}
      {history.length > 1 && (
        <div className="glass-card rounded-2xl p-6">
          <h2 className="text-lg font-bold mb-4">All Quiz Attempts</h2>
          <div className="space-y-2">
            {history.map((h) => (
              <Link
                key={h._id}
                to={`/quiz-results/${h._id}`}
                className="flex items-center justify-between p-3 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-900 border border-slate-200/60 dark:border-slate-800"
              >
                <span className="font-medium text-sm">{h.quizTitle}</span>
                <span className="font-bold text-sm text-indigo-600">{h.percentage}%</span>
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
