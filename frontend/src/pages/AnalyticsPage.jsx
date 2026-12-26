import { useEffect, useState } from 'react';
import { BarChart3, Cpu, AlertTriangle, CheckCircle2, Info } from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  LineChart,
  Line,
} from 'recharts';
import axiosClient from '../api/axiosClient';
import { SkeletonCard } from '../components/SkeletonCard';

export default function AnalyticsPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const res = await axiosClient.get('/analytics/performance');
        setData(res.data);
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
        <SkeletonCard rows={5} />
        <SkeletonCard rows={5} />
      </div>
    );
  }

  const pred = data?.prediction || {};
  const metrics = data?.metrics || {};

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <div>
        <h1 className="text-2xl sm:text-3xl font-display font-bold flex items-center gap-2">
          <BarChart3 className="w-7 h-7 text-indigo-600" />
          <span>Performance Analytics &amp; ML Prediction</span>
        </h1>
        <p className="text-sm text-slate-500 mt-1">
          Powered by Python FastAPI + Scikit-Learn ({pred.modelUsed || 'RandomForestRegressor'}) using your real MongoDB activity.
        </p>
      </div>

      {/* ML Prediction Card */}
      <div className="glass-card rounded-3xl p-6 sm:p-8 border-indigo-200/80 dark:border-indigo-900/60 bg-gradient-to-br from-white to-indigo-50/40 dark:from-slate-900 dark:to-indigo-950/30">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-100 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300 text-xs font-bold">
              <Cpu className="w-3.5 h-3.5" />
              <span>{pred.modelUsed || 'RandomForestRegressor'}</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-display font-bold">
              Expected Academic Performance:{' '}
              <span className="text-indigo-600 dark:text-indigo-400">{pred.predictedScore ?? 0}%</span>
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-300 flex items-start gap-2">
              <Info className="w-4 h-4 text-indigo-500 shrink-0 mt-0.5" />
              <span>{pred.dataSufficiency?.limitationNote}</span>
            </p>
          </div>

          <div className="flex flex-wrap gap-3 shrink-0">
            <div className="px-4 py-3 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-center min-w-[120px]">
              <p className="text-xs text-slate-500">Confidence</p>
              <p className="font-bold capitalize text-sm mt-0.5">{pred.confidence || 'low'}</p>
            </div>
            <div className="px-4 py-3 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-center min-w-[130px]">
              <p className="text-xs text-slate-500">Support Status</p>
              <p
                className={`font-bold text-sm mt-0.5 flex items-center justify-center gap-1 ${
                  pred.needsSupport ? 'text-amber-600' : 'text-emerald-600'
                }`}
              >
                {pred.needsSupport ? <AlertTriangle className="w-4 h-4" /> : <CheckCircle2 className="w-4 h-4" />}
                {pred.needsSupport ? 'Needs Support' : 'On Track'}
              </p>
            </div>
          </div>
        </div>

        {/* Actionable Recommendations */}
        {pred.recommendations?.length > 0 && (
          <div className="mt-6 pt-5 border-t border-slate-200/70 dark:border-slate-800">
            <p className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
              Actionable ML Recommendations
            </p>
            <ul className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
              {pred.recommendations.map((r, i) => (
                <li key={i} className="text-sm flex items-start gap-2 text-slate-700 dark:text-slate-300">
                  <CheckCircle2 className="w-4 h-4 text-indigo-600 shrink-0 mt-0.5" />
                  <span>{r}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      {/* Summary Metrics */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="glass-card rounded-2xl p-5">
          <p className="text-xs text-slate-500">Average Quiz Score</p>
          <p className="text-2xl font-bold mt-1">{metrics.avgQuizScore ?? 0}%</p>
        </div>
        <div className="glass-card rounded-2xl p-5">
          <p className="text-xs text-slate-500">Course Completion</p>
          <p className="text-2xl font-bold mt-1">{metrics.courseCompletionRate ?? 0}%</p>
        </div>
        <div className="glass-card rounded-2xl p-5">
          <p className="text-xs text-slate-500">Quizzes Completed</p>
          <p className="text-2xl font-bold mt-1">{metrics.quizCount ?? 0}</p>
        </div>
        <div className="glass-card rounded-2xl p-5">
          <p className="text-xs text-slate-500">Est. Study Hours</p>
          <p className="text-2xl font-bold mt-1">{metrics.studyHoursProxy ?? 0}h</p>
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="glass-card rounded-2xl p-6">
          <h3 className="font-bold text-lg mb-4">Quiz Score History</h3>
          {data?.quizHistory?.length > 0 ? (
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={data.quizHistory}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" className="dark:opacity-20" />
                  <XAxis dataKey="title" tick={{ fontSize: 11 }} />
                  <YAxis domain={[0, 100]} tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Line type="monotone" dataKey="score" stroke="#4f46e5" strokeWidth={2.5} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <p className="text-sm text-slate-500 py-12 text-center">No quiz history available yet.</p>
          )}
        </div>

        <div className="glass-card rounded-2xl p-6">
          <h3 className="font-bold text-lg mb-4">Topic Accuracy Breakdown</h3>
          {data?.topicBreakdown?.length > 0 ? (
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data.topicBreakdown}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" className="dark:opacity-20" />
                  <XAxis dataKey="topic" tick={{ fontSize: 11 }} />
                  <YAxis domain={[0, 100]} tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Bar dataKey="accuracy" fill="#6366f1" radius={[8, 8, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <p className="text-sm text-slate-500 py-12 text-center">Complete quizzes to see topic-level accuracy.</p>
          )}
        </div>
      </div>
    </div>
  );
}
