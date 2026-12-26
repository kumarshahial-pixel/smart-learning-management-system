import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import { Sparkles, Loader2, Play, History } from 'lucide-react';
import axiosClient from '../api/axiosClient';
import { useToast } from '../context/ToastContext';

export default function QuizGeneratorPage() {
  const { addToast } = useToast();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const [pdfs, setPdfs] = useState([]);
  const [recentQuizzes, setRecentQuizzes] = useState([]);
  const [pdfId, setPdfId] = useState(searchParams.get('pdfId') || '');
  const [topic, setTopic] = useState('');
  const [difficulty, setDifficulty] = useState('medium');
  const [numQuestions, setNumQuestions] = useState(5);
  const [questionTypes, setQuestionTypes] = useState(['mcq', 'true_false', 'short_answer']);
  const [generating, setGenerating] = useState(false);

  useEffect(() => {
    const loadData = async () => {
      try {
        const [pdfRes, quizRes] = await Promise.all([
          axiosClient.get('/pdfs'),
          axiosClient.get('/quizzes'),
        ]);
        setPdfs(pdfRes.data.pdfs || []);
        setRecentQuizzes(quizRes.data.quizzes || []);
      } catch {
        // ignore
      }
    };
    loadData();
  }, []);

  const toggleType = (type) => {
    setQuestionTypes((prev) =>
      prev.includes(type)
        ? prev.length > 1
          ? prev.filter((t) => t !== type)
          : prev
        : [...prev, type]
    );
  };

  const handleGenerate = async (e) => {
    e.preventDefault();
    if (!pdfId && !topic.trim()) {
      addToast('Please select a PDF or enter a study topic', 'error');
      return;
    }
    setGenerating(true);
    try {
      const { data } = await axiosClient.post('/quizzes/generate', {
        pdfId: pdfId || null,
        topic: topic.trim(),
        difficulty,
        numQuestions: Number(numQuestions),
        questionTypes,
      });
      addToast(`Quiz generated (${data.aiMode === 'live_llm' ? 'Live LLM' : 'AI Demo Mode'})!`, 'success');
      navigate(`/quiz/${data.quiz._id}`);
    } catch (err) {
      addToast(err.response?.data?.message || 'Failed to generate quiz', 'error');
    } finally {
      setGenerating(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl sm:text-3xl font-display font-bold flex items-center gap-2">
            <Sparkles className="w-7 h-7 text-indigo-600" />
            <span>AI PDF Quiz Generator</span>
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Turn any uploaded PDF or topic into a timed interactive quiz with MCQ, True/False, and Short-Answer questions.
          </p>
        </div>
        <Link
          to="/quiz-results"
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-sm font-medium hover:bg-slate-100 dark:hover:bg-slate-800"
        >
          <History className="w-4 h-4" />
          <span>Past Results</span>
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <form onSubmit={handleGenerate} className="lg:col-span-2 glass-card rounded-2xl p-6 space-y-5">
          <div>
            <label className="block text-sm font-medium mb-1.5">Select Uploaded PDF (Optional)</label>
            <select
              value={pdfId}
              onChange={(e) => setPdfId(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm"
            >
              <option value="">-- Generate from Custom Topic --</option>
              {pdfs.map((p) => (
                <option key={p._id} value={p._id}>
                  {p.title} ({p.wordCount} words)
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium mb-1.5">Study Topic / Focus Area</label>
            <input
              type="text"
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              placeholder="e.g., Random Forest Regression, React Hooks, JWT Authentication"
              className="w-full px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1.5">Difficulty Level</label>
              <select
                value={difficulty}
                onChange={(e) => setDifficulty(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm"
              >
                <option value="easy">Easy</option>
                <option value="medium">Medium</option>
                <option value="hard">Hard</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium mb-1.5">Number of Questions</label>
              <select
                value={numQuestions}
                onChange={(e) => setNumQuestions(Number(e.target.value))}
                className="w-full px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm"
              >
                <option value={3}>3 Questions</option>
                <option value={5}>5 Questions</option>
                <option value={8}>8 Questions</option>
                <option value={10}>10 Questions</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Question Types</label>
            <div className="flex flex-wrap gap-3">
              {[
                { id: 'mcq', label: 'Multiple Choice (MCQ)' },
                { id: 'true_false', label: 'True / False' },
                { id: 'short_answer', label: 'Short Answer' },
              ].map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => toggleType(t.id)}
                  className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-medium border transition-colors ${
                    questionTypes.includes(t.id)
                      ? 'bg-indigo-600 text-white border-indigo-600'
                      : 'border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </div>

          <button
            type="submit"
            disabled={generating}
            className="w-full py-3.5 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-700 hover:to-violet-700 disabled:opacity-60 text-white font-semibold flex items-center justify-center gap-2 shadow-lg shadow-indigo-500/20"
          >
            {generating ? <Loader2 className="w-5 h-5 animate-spin" /> : <Sparkles className="w-5 h-5" />}
            <span>{generating ? 'Generating Quiz with AI...' : 'Generate & Start Quiz'}</span>
          </button>
        </form>

        <div className="glass-card rounded-2xl p-6 space-y-4 h-fit">
          <h2 className="text-lg font-bold">Your Generated Quizzes</h2>
          {recentQuizzes.length === 0 ? (
            <p className="text-sm text-slate-500">No quizzes generated yet.</p>
          ) : (
            <div className="space-y-3">
              {recentQuizzes.slice(0, 6).map((q) => (
                <div key={q._id} className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <p className="font-semibold text-sm truncate">{q.title}</p>
                    <p className="text-xs text-slate-500">
                      {q.questions?.length || 0} Qs • {q.difficulty}
                    </p>
                  </div>
                  <Link
                    to={`/quiz/${q._id}`}
                    className="px-3 py-1.5 rounded-lg bg-indigo-50 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-400 text-xs font-semibold flex items-center gap-1 shrink-0"
                  >
                    <Play className="w-3 h-3" /> Attempt
                  </Link>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
