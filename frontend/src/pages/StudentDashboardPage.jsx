import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  BookOpen,
  CheckCircle2,
  Award,
  TrendingUp,
  Bot,
  FileUp,
  Sparkles,
  Clock,
  ArrowRight,
  Compass,
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts';
import axiosClient from '../api/axiosClient';
import { useAuth } from '../context/AuthContext';
import { SkeletonCard } from '../components/SkeletonCard';

export default function StudentDashboardPage() {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const res = await axiosClient.get('/analytics/dashboard');
        setData(res.data);
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load dashboard');
      } finally {
        setLoading(false);
      }
    };
    fetchDashboard();
  }, []);

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 grid grid-cols-1 md:grid-cols-4 gap-6">
        <SkeletonCard rows={2} />
        <SkeletonCard rows={2} />
        <SkeletonCard rows={2} />
        <SkeletonCard rows={2} />
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-12 text-center">
        <p className="text-rose-600 font-medium">{error}</p>
      </div>
    );
  }

  const stats = data?.stats || {};
  const cards = [
    {
      label: 'Enrolled Courses',
      value: stats.enrolledCourses ?? 0,
      icon: BookOpen,
      color: 'text-indigo-600 bg-indigo-50 dark:bg-indigo-950/60',
    },
    {
      label: 'Completed Lessons',
      value: stats.completedLessons ?? 0,
      icon: CheckCircle2,
      color: 'text-emerald-600 bg-emerald-50 dark:bg-emerald-950/60',
    },
    {
      label: 'Quiz Average Score',
      value: `${stats.quizAverage ?? 0}%`,
      icon: Award,
      color: 'text-amber-600 bg-amber-50 dark:bg-amber-950/60',
    },
    {
      label: 'Learning Progress',
      value: `${stats.learningProgress ?? 0}%`,
      icon: TrendingUp,
      color: 'text-violet-600 bg-violet-50 dark:bg-violet-950/60',
    },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-display font-bold text-slate-900 dark:text-white">
            Welcome back, {user?.name?.split(' ')[0]}!
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Goal: {user?.learningGoal || 'Keep building momentum every day'}
          </p>
        </div>
        <div className="flex flex-wrap gap-2.5">
          <Link
            to="/upload-pdf"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm font-medium hover:bg-slate-50 dark:hover:bg-slate-800"
          >
            <FileUp className="w-4 h-4 text-indigo-600" />
            <span>Upload PDF</span>
          </Link>
          <Link
            to="/quiz-generator"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold shadow-sm"
          >
            <Sparkles className="w-4 h-4" />
            <span>Generate AI Quiz</span>
          </Link>
          <Link
            to="/chatbot"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-violet-600 hover:bg-violet-700 text-white text-sm font-semibold shadow-sm"
          >
            <Bot className="w-4 h-4" />
            <span>Ask AI Tutor</span>
          </Link>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {cards.map((c) => {
          const Icon = c.icon;
          return (
            <div key={c.label} className="glass-card rounded-2xl p-5 flex items-center justify-between">
              <div>
                <p className="text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                  {c.label}
                </p>
                <p className="text-2xl sm:text-3xl font-display font-bold mt-1">{c.value}</p>
              </div>
              <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${c.color}`}>
                <Icon className="w-6 h-6" />
              </div>
            </div>
          );
        })}
      </div>

      {/* Charts + Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 glass-card rounded-2xl p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-bold">Quiz Score Performance</h2>
            <Link to="/analytics" className="text-xs font-semibold text-indigo-600 hover:underline">
              Full ML Analytics &rarr;
            </Link>
          </div>
          {data?.scoreTrend?.length > 0 ? (
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={data.scoreTrend}>
                  <defs>
                    <linearGradient id="scoreGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#6366f1" stopOpacity={0.35} />
                      <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" className="dark:opacity-20" />
                  <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                  <YAxis domain={[0, 100]} tick={{ fontSize: 12 }} />
                  <Tooltip />
                  <Area type="monotone" dataKey="score" stroke="#4f46e5" strokeWidth={2.5} fill="url(#scoreGrad)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="h-64 flex flex-col items-center justify-center text-slate-500 text-sm">
              <p>No quiz attempts yet. Generate your first AI quiz to see analytics!</p>
              <Link to="/quiz-generator" className="mt-3 text-indigo-600 font-semibold hover:underline">
                Create Quiz Now
              </Link>
            </div>
          )}
        </div>

        <div className="glass-card rounded-2xl p-6 flex flex-col">
          <h2 className="text-lg font-bold mb-4">Recent Activity</h2>
          {data?.recentActivities?.length > 0 ? (
            <div className="space-y-3 flex-1">
              {data.recentActivities.map((act, idx) => (
                <div key={idx} className="flex items-start gap-3 p-3 rounded-xl bg-slate-50 dark:bg-slate-900/60">
                  <Clock className="w-4 h-4 text-indigo-600 mt-0.5 shrink-0" />
                  <div>
                    <p className="text-sm font-medium text-slate-800 dark:text-slate-200">{act.title}</p>
                    <p className="text-xs text-slate-400 mt-0.5">
                      {new Date(act.date).toLocaleDateString()}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-slate-500">No recent learning activity recorded.</p>
          )}
        </div>
      </div>

      {/* Recommended Courses & Upcoming Assessments */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 glass-card rounded-2xl p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-bold">Recommended Courses</h2>
            <Link to="/recommendations" className="text-xs font-semibold text-indigo-600 hover:underline flex items-center gap-1">
              <Compass className="w-3.5 h-3.5" /> Personalized Plan
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {(data?.recommendedCourses || []).map((course) => (
              <Link
                key={course._id}
                to={`/courses/${course._id}`}
                className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 hover:border-indigo-400 transition-colors flex flex-col justify-between"
              >
                <div>
                  <span className="text-xs font-semibold text-indigo-600 dark:text-indigo-400">{course.category}</span>
                  <h3 className="font-bold text-slate-900 dark:text-white mt-1 line-clamp-1">{course.title}</h3>
                  <p className="text-xs text-slate-500 mt-1 line-clamp-2">{course.description}</p>
                </div>
                <span className="mt-3 text-xs font-semibold text-indigo-600 inline-flex items-center gap-1">
                  View Course <ArrowRight className="w-3 h-3" />
                </span>
              </Link>
            ))}
          </div>
        </div>

        <div className="glass-card rounded-2xl p-6">
          <h2 className="text-lg font-bold mb-4">Upcoming Assessments</h2>
          <div className="space-y-3">
            {(data?.upcomingAssessments || []).map((item, idx) => (
              <div key={idx} className="p-4 rounded-xl border border-slate-200 dark:border-slate-800">
                <p className="font-semibold text-sm">{item.title}</p>
                <div className="flex items-center justify-between mt-2 text-xs text-slate-500">
                  <span>{item.due}</span>
                  <span className="px-2 py-0.5 rounded-full bg-indigo-50 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-400 font-medium">
                    {item.difficulty}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
