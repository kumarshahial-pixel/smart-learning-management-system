import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Compass, AlertCircle, BookOpen, Sparkles, Bot, ArrowRight } from 'lucide-react';
import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';
import axiosClient from '../api/axiosClient';
import { SkeletonCard } from '../components/SkeletonCard';

export default function RecommendationsPage() {
  const [rec, setRec] = useState(null);
  const [timeline, setTimeline] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const { data } = await axiosClient.get('/recommendations');
        setRec(data.recommendation);
        setTimeline(data.progressTimeline || []);
      } catch {
        // ignore
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto p-8 grid grid-cols-1 md:grid-cols-2 gap-6">
        <SkeletonCard rows={4} />
        <SkeletonCard rows={4} />
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <div>
        <h1 className="text-2xl sm:text-3xl font-display font-bold flex items-center gap-2">
          <Compass className="w-7 h-7 text-indigo-600" />
          <span>Personalized Learning Recommendations</span>
        </h1>
        <p className="text-sm text-slate-500 mt-1">{rec?.improvementSummary}</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Weak Topics */}
        <div className="glass-card rounded-2xl p-6 space-y-4">
          <h2 className="text-lg font-bold flex items-center gap-2">
            <AlertCircle className="w-5 h-5 text-amber-500" />
            <span>Weak Topics Identified</span>
          </h2>
          {rec?.weakTopics?.length > 0 ? (
            <div className="space-y-3">
              {rec.weakTopics.map((wt, i) => (
                <div key={i} className="p-4 rounded-xl bg-amber-50/70 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 flex items-center justify-between">
                  <div>
                    <p className="font-semibold text-sm">{wt.topic}</p>
                    <p className="text-xs text-slate-500">{wt.attempts} quiz signal(s)</p>
                  </div>
                  <span className="text-sm font-bold text-amber-700 dark:text-amber-400">{wt.averageScore}%</span>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-slate-500">
              No weak topics flagged! Keep taking quizzes to continuously evaluate topic mastery.
            </p>
          )}
        </div>

        {/* Improvement Over Time */}
        <div className="glass-card rounded-2xl p-6">
          <h2 className="text-lg font-bold mb-4">Score Improvement Over Time</h2>
          {timeline.length > 0 ? (
            <div className="h-56">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={timeline}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" className="dark:opacity-20" />
                  <XAxis dataKey="label" tick={{ fontSize: 11 }} />
                  <YAxis domain={[0, 100]} tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Line type="monotone" dataKey="score" stroke="#6366f1" strokeWidth={2.5} dot={{ r: 4 }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <p className="text-sm text-slate-500">Complete quizzes to visualize your improvement trajectory.</p>
          )}
        </div>
      </div>

      {/* Study Suggestions */}
      <div className="glass-card rounded-2xl p-6 space-y-4">
        <h2 className="text-lg font-bold">Personalized Study Suggestions</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {(rec?.studySuggestions || []).map((s, idx) => (
            <div key={idx} className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 flex flex-col justify-between">
              <div>
                <h3 className="font-bold text-sm">{s.title}</h3>
                <p className="text-xs text-slate-500 mt-1.5 leading-relaxed">{s.description}</p>
              </div>
              <Link
                to={s.actionType === 'chatbot' ? '/chatbot' : s.actionType === 'course' ? '/courses' : '/quiz-generator'}
                className="mt-4 text-xs font-semibold text-indigo-600 inline-flex items-center gap-1 hover:underline"
              >
                {s.actionType === 'chatbot' ? <Bot className="w-3.5 h-3.5" /> : s.actionType === 'course' ? <BookOpen className="w-3.5 h-3.5" /> : <Sparkles className="w-3.5 h-3.5" />}
                <span>Take Action</span>
                <ArrowRight className="w-3 h-3" />
              </Link>
            </div>
          ))}
        </div>
      </div>

      {/* Recommended Courses */}
      {rec?.recommendedCourses?.length > 0 && (
        <div className="glass-card rounded-2xl p-6 space-y-4">
          <h2 className="text-lg font-bold">Recommended Next Courses</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {rec.recommendedCourses.map((rc, idx) =>
              rc.course ? (
                <Link
                  key={idx}
                  to={`/courses/${rc.course._id}`}
                  className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 hover:border-indigo-400 transition-colors flex items-center justify-between gap-4"
                >
                  <div>
                    <span className="text-[11px] font-bold uppercase text-indigo-600">{rc.priority} priority</span>
                    <h3 className="font-bold text-base mt-0.5">{rc.course.title}</h3>
                    <p className="text-xs text-slate-500 mt-1">{rc.reason}</p>
                  </div>
                  <ArrowRight className="w-5 h-5 text-indigo-600 shrink-0" />
                </Link>
              ) : null
            )}
          </div>
        </div>
      )}
    </div>
  );
}
