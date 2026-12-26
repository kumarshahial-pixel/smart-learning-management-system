import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, BookOpen, Clock, Users, CheckCircle2, ArrowRight } from 'lucide-react';
import axiosClient from '../api/axiosClient';
import { useToast } from '../context/ToastContext';
import { SkeletonCard, EmptyState } from '../components/SkeletonCard';

export default function CoursesPage() {
  const { addToast } = useToast();
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [tab, setTab] = useState('all'); // 'all' | 'enrolled'

  const categories = [
    'All',
    'Artificial Intelligence',
    'Web Development',
    'Data Science',
    'Computer Science',
    'Mathematics',
  ];

  const fetchCourses = async () => {
    setLoading(true);
    try {
      const { data } = await axiosClient.get('/courses', {
        params: { search, category },
      });
      setCourses(data.courses || []);
    } catch {
      addToast('Failed to load courses', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCourses();
  }, [category]);

  const handleSearch = (e) => {
    e.preventDefault();
    fetchCourses();
  };

  const handleEnroll = async (courseId) => {
    try {
      const { data } = await axiosClient.post(`/courses/${courseId}/enroll`);
      addToast(data.message, 'success');
      fetchCourses();
    } catch (err) {
      addToast(err.response?.data?.message || 'Enrollment failed', 'error');
    }
  };

  const displayed = tab === 'enrolled' ? courses.filter((c) => c.isEnrolled) : courses;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-display font-bold">Courses &amp; Curriculum</h1>
          <p className="text-sm text-slate-500 mt-1">
            Browse curated courses, enroll, and track lesson completion.
          </p>
        </div>

        <div className="flex bg-slate-100 dark:bg-slate-900 p-1 rounded-xl border border-slate-200 dark:border-slate-800 w-fit">
          <button
            onClick={() => setTab('all')}
            className={`px-4 py-1.5 rounded-lg text-sm font-medium transition-colors ${
              tab === 'all' ? 'bg-white dark:bg-slate-800 shadow-sm text-indigo-600 dark:text-indigo-400' : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            All Courses
          </button>
          <button
            onClick={() => setTab('enrolled')}
            className={`px-4 py-1.5 rounded-lg text-sm font-medium transition-colors ${
              tab === 'enrolled' ? 'bg-white dark:bg-slate-800 shadow-sm text-indigo-600 dark:text-indigo-400' : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            My Enrolled
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <form onSubmit={handleSearch} className="flex-1 relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search courses by title, tag, or topic..."
            className="w-full pl-10 pr-24 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm outline-none focus:ring-2 focus:ring-indigo-500"
          />
          <button
            type="submit"
            className="absolute right-1.5 top-1.5 px-3.5 py-1.5 rounded-lg bg-indigo-600 text-white text-xs font-semibold"
          >
            Search
          </button>
        </form>

        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm"
        >
          {categories.map((cat) => (
            <option key={cat} value={cat}>{cat}</option>
          ))}
        </select>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <SkeletonCard rows={4} />
          <SkeletonCard rows={4} />
          <SkeletonCard rows={4} />
        </div>
      ) : displayed.length === 0 ? (
        <EmptyState
          icon={BookOpen}
          title="No courses match your filter"
          description="Try clearing the search query or switching to All Courses."
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {displayed.map((course) => (
            <div key={course._id} className="glass-card rounded-2xl p-6 flex flex-col justify-between hover:-translate-y-0.5 transition-all">
              <div>
                <div className="flex items-center justify-between gap-2 mb-3">
                  <span className="px-2.5 py-1 rounded-full bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 text-xs font-semibold">
                    {course.category}
                  </span>
                  <span className="text-xs font-medium text-slate-500">{course.level}</span>
                </div>

                <h3 className="text-lg font-bold text-slate-900 dark:text-white line-clamp-2">{course.title}</h3>
                <p className="text-sm text-slate-600 dark:text-slate-400 mt-2 line-clamp-3">{course.description}</p>

                <div className="flex items-center gap-4 mt-4 text-xs text-slate-500">
                  <span className="flex items-center gap-1"><Clock className="w-3.5 h-3.5" /> {course.durationHours}h</span>
                  <span className="flex items-center gap-1"><BookOpen className="w-3.5 h-3.5" /> {course.totalLessons} lessons</span>
                  <span className="flex items-center gap-1"><Users className="w-3.5 h-3.5" /> {course.enrolledCount}</span>
                </div>

                {course.isEnrolled && (
                  <div className="mt-4">
                    <div className="flex justify-between text-xs mb-1">
                      <span className="text-emerald-600 font-semibold flex items-center gap-1">
                        <CheckCircle2 className="w-3.5 h-3.5" /> Enrolled
                      </span>
                      <span>{course.progressPercent}%</span>
                    </div>
                    <div className="w-full h-2 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                      <div
                        className="h-full bg-emerald-500 rounded-full"
                        style={{ width: `${course.progressPercent}%` }}
                      />
                    </div>
                  </div>
                )}
              </div>

              <div className="mt-5 pt-4 border-t border-slate-200/70 dark:border-slate-800 flex items-center justify-between gap-2">
                <Link
                  to={`/courses/${course._id}`}
                  className="text-sm font-semibold text-indigo-600 dark:text-indigo-400 hover:underline inline-flex items-center gap-1"
                >
                  <span>{course.isEnrolled ? 'Continue Learning' : 'View Details'}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
                {!course.isEnrolled && (
                  <button
                    onClick={() => handleEnroll(course._id)}
                    className="px-3.5 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold"
                  >
                    Enroll Free
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
