import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Users, BookOpen, Award, FileText, ShieldCheck, ArrowRight } from 'lucide-react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';
import axiosClient from '../api/axiosClient';
import { SkeletonCard } from '../components/SkeletonCard';

export default function AdminDashboardPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const res = await axiosClient.get('/admin/stats');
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
      <div className="max-w-7xl mx-auto p-8 grid grid-cols-1 md:grid-cols-4 gap-6">
        <SkeletonCard rows={2} />
        <SkeletonCard rows={2} />
        <SkeletonCard rows={2} />
        <SkeletonCard rows={2} />
      </div>
    );
  }

  const stats = data?.stats || {};
  const cards = [
    { label: 'Registered Students', value: stats.totalStudents ?? 0, icon: Users, color: 'text-indigo-600 bg-indigo-50 dark:bg-indigo-950/60' },
    { label: 'Published Courses', value: stats.totalCourses ?? 0, icon: BookOpen, color: 'text-emerald-600 bg-emerald-50 dark:bg-emerald-950/60' },
    { label: 'Platform Avg Score', value: `${stats.platformAvgScore ?? 0}%`, icon: Award, color: 'text-amber-600 bg-amber-50 dark:bg-amber-950/60' },
    { label: 'Uploaded PDFs', value: stats.totalPdfs ?? 0, icon: FileText, color: 'text-violet-600 bg-violet-50 dark:bg-violet-950/60' },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-display font-bold flex items-center gap-2">
            <ShieldCheck className="w-7 h-7 text-indigo-600" />
            <span>Admin Control Center</span>
          </h1>
          <p className="text-sm text-slate-500 mt-1">Monitor platform metrics, manage courses, and oversee student progress.</p>
        </div>

        <div className="flex gap-2.5">
          <Link
            to="/admin/courses"
            className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold inline-flex items-center gap-1.5"
          >
            <span>Manage Courses</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
          <Link
            to="/admin/students"
            className="px-4 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-sm font-semibold hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            Manage Students
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {cards.map((c) => {
          const Icon = c.icon;
          return (
            <div key={c.label} className="glass-card rounded-2xl p-5 flex items-center justify-between">
              <div>
                <p className="text-xs font-medium text-slate-500 uppercase">{c.label}</p>
                <p className="text-2xl sm:text-3xl font-display font-bold mt-1">{c.value}</p>
              </div>
              <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${c.color}`}>
                <Icon className="w-6 h-6" />
              </div>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="glass-card rounded-2xl p-6">
          <h2 className="text-lg font-bold mb-4">Course Enrollment Distribution</h2>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data?.courseDistribution || []}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" className="dark:opacity-20" />
                <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                <Tooltip />
                <Bar dataKey="enrolled" fill="#6366f1" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="glass-card rounded-2xl p-6">
          <h2 className="text-lg font-bold mb-4">Recent Student Quiz Attempts</h2>
          <div className="space-y-3">
            {(data?.recentAttempts || []).length === 0 ? (
              <p className="text-sm text-slate-500">No quiz attempts recorded yet.</p>
            ) : (
              data.recentAttempts.map((a) => (
                <div key={a._id} className="p-3 rounded-xl bg-slate-50 dark:bg-slate-900/70 flex items-center justify-between">
                  <div>
                    <p className="text-sm font-semibold">{a.student?.name || 'Student'}</p>
                    <p className="text-xs text-slate-500">{a.quizTitle}</p>
                  </div>
                  <span className="font-bold text-sm text-indigo-600">{a.percentage}%</span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
