import { useEffect, useState } from 'react';
import { Plus, Trash2, BookOpen, PlusCircle } from 'lucide-react';
import axiosClient from '../api/axiosClient';
import { useToast } from '../context/ToastContext';

export default function AdminCoursesPage() {
  const { addToast } = useToast();
  const [courses, setCourses] = useState([]);
  const [form, setForm] = useState({
    title: '',
    description: '',
    category: 'Artificial Intelligence',
    level: 'Beginner',
    durationHours: 8,
    tags: '',
  });
  const [lessonForm, setLessonForm] = useState({
    courseId: '',
    title: '',
    moduleTitle: 'Module 1: Core Concepts',
    content: '',
    durationMinutes: 20,
  });

  const loadCourses = async () => {
    try {
      const { data } = await axiosClient.get('/courses');
      setCourses(data.courses || []);
      if (data.courses?.length > 0 && !lessonForm.courseId) {
        setLessonForm((prev) => ({ ...prev, courseId: data.courses[0]._id }));
      }
    } catch {
      addToast('Failed to load courses', 'error');
    }
  };

  useEffect(() => {
    loadCourses();
  }, []);

  const handleCreateCourse = async (e) => {
    e.preventDefault();
    try {
      await axiosClient.post('/admin/courses', form);
      addToast('Course created!', 'success');
      setForm({
        title: '',
        description: '',
        category: 'Artificial Intelligence',
        level: 'Beginner',
        durationHours: 8,
        tags: '',
      });
      loadCourses();
    } catch (err) {
      addToast(err.response?.data?.message || 'Failed to create course', 'error');
    }
  };

  const handleDeleteCourse = async (id) => {
    try {
      await axiosClient.delete(`/admin/courses/${id}`);
      addToast('Course deleted', 'info');
      loadCourses();
    } catch {
      addToast('Failed to delete course', 'error');
    }
  };

  const handleAddLesson = async (e) => {
    e.preventDefault();
    if (!lessonForm.courseId) return;
    try {
      await axiosClient.post(`/admin/courses/${lessonForm.courseId}/lessons`, {
        title: lessonForm.title,
        moduleTitle: lessonForm.moduleTitle,
        content: lessonForm.content,
        durationMinutes: Number(lessonForm.durationMinutes),
      });
      addToast('Lesson added to course!', 'success');
      setLessonForm((prev) => ({ ...prev, title: '', content: '' }));
      loadCourses();
    } catch (err) {
      addToast(err.response?.data?.message || 'Failed to add lesson', 'error');
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <div>
        <h1 className="text-2xl sm:text-3xl font-display font-bold">Course &amp; Content Management</h1>
        <p className="text-sm text-slate-500 mt-1">Create courses, add lessons, and manage curriculum.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Create Course */}
        <form onSubmit={handleCreateCourse} className="glass-card rounded-2xl p-6 space-y-4">
          <h2 className="font-bold text-lg flex items-center gap-2">
            <Plus className="w-5 h-5 text-indigo-600" /> Create New Course
          </h2>
          <input
            type="text"
            required
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            placeholder="Course Title"
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm"
          />
          <textarea
            rows={3}
            required
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            placeholder="Course Description"
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm"
          />
          <div className="grid grid-cols-2 gap-3">
            <select
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
              className="px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm"
            >
              <option>Artificial Intelligence</option>
              <option>Web Development</option>
              <option>Data Science</option>
              <option>Computer Science</option>
              <option>Mathematics</option>
            </select>
            <select
              value={form.level}
              onChange={(e) => setForm({ ...form, level: e.target.value })}
              className="px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm"
            >
              <option>Beginner</option>
              <option>Intermediate</option>
              <option>Advanced</option>
            </select>
          </div>
          <button type="submit" className="w-full py-2.5 rounded-xl bg-indigo-600 text-white font-semibold text-sm">
            Create Course
          </button>
        </form>

        {/* Add Lesson */}
        <form onSubmit={handleAddLesson} className="glass-card rounded-2xl p-6 space-y-4">
          <h2 className="font-bold text-lg flex items-center gap-2">
            <PlusCircle className="w-5 h-5 text-emerald-600" /> Add Lesson to Course
          </h2>
          <select
            value={lessonForm.courseId}
            onChange={(e) => setLessonForm({ ...lessonForm, courseId: e.target.value })}
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm"
          >
            {courses.map((c) => (
              <option key={c._id} value={c._id}>{c.title}</option>
            ))}
          </select>
          <input
            type="text"
            required
            value={lessonForm.title}
            onChange={(e) => setLessonForm({ ...lessonForm, title: e.target.value })}
            placeholder="Lesson Title"
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm"
          />
          <textarea
            rows={3}
            required
            value={lessonForm.content}
            onChange={(e) => setLessonForm({ ...lessonForm, content: e.target.value })}
            placeholder="Lesson Study Content..."
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm"
          />
          <button type="submit" className="w-full py-2.5 rounded-xl bg-emerald-600 text-white font-semibold text-sm">
            Add Lesson
          </button>
        </form>
      </div>

      {/* Existing Courses */}
      <div className="glass-card rounded-2xl p-6 space-y-4">
        <h2 className="font-bold text-lg flex items-center gap-2">
          <BookOpen className="w-5 h-5 text-indigo-600" /> All Courses ({courses.length})
        </h2>
        <div className="divide-y divide-slate-200 dark:divide-slate-800">
          {courses.map((c) => (
            <div key={c._id} className="py-3.5 flex items-center justify-between gap-4">
              <div>
                <p className="font-bold text-sm sm:text-base">{c.title}</p>
                <p className="text-xs text-slate-500">
                  {c.category} • {c.level} • {c.totalLessons} lessons • {c.enrolledCount} enrolled
                </p>
              </div>
              <button
                onClick={() => handleDeleteCourse(c._id)}
                className="p-2 rounded-lg text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40"
                title="Delete Course"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
