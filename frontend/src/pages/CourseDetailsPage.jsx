import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { BookOpen, CheckCircle2, Circle, Clock, ArrowLeft, PlayCircle } from 'lucide-react';
import axiosClient from '../api/axiosClient';
import { useToast } from '../context/ToastContext';

export default function CourseDetailsPage() {
  const { id } = useParams();
  const { addToast } = useToast();

  const [course, setCourse] = useState(null);
  const [lessons, setLessons] = useState([]);
  const [enrollment, setEnrollment] = useState(null);
  const [activeLesson, setActiveLesson] = useState(null);
  const [loading, setLoading] = useState(true);

  const loadCourse = async () => {
    try {
      const { data } = await axiosClient.get(`/courses/${id}`);
      setCourse(data.course);
      setLessons(data.lessons || []);
      setEnrollment(data.enrollment);
      if (data.lessons?.length > 0 && !activeLesson) {
        setActiveLesson(data.lessons[0]);
      }
    } catch {
      addToast('Failed to load course details', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCourse();
  }, [id]);

  const handleEnroll = async () => {
    try {
      const { data } = await axiosClient.post(`/courses/${id}/enroll`);
      setEnrollment(data.enrollment);
      addToast('Enrolled successfully!', 'success');
    } catch (err) {
      addToast(err.response?.data?.message || 'Failed to enroll', 'error');
    }
  };

  const handleCompleteLesson = async (lessonId) => {
    try {
      const { data } = await axiosClient.post(`/courses/${id}/lessons/${lessonId}/complete`);
      setEnrollment(data.enrollment);
      addToast('Lesson marked as completed!', 'success');
    } catch (err) {
      addToast(err.response?.data?.message || 'Could not update lesson', 'error');
    }
  };

  if (loading) {
    return <div className="max-w-6xl mx-auto p-12 text-center text-slate-500">Loading course...</div>;
  }

  if (!course) {
    return <div className="max-w-6xl mx-auto p-12 text-center text-rose-500">Course not found.</div>;
  }

  const completedSet = new Set((enrollment?.completedLessons || []).map(String));

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <Link to="/courses" className="inline-flex items-center gap-1.5 text-sm text-slate-500 hover:text-indigo-600">
        <ArrowLeft className="w-4 h-4" /> Back to Courses
      </Link>

      {/* Course Banner */}
      <div className="glass-card rounded-3xl p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="space-y-2 max-w-2xl">
          <span className="px-3 py-1 rounded-full bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 text-xs font-semibold">
            {course.category} • {course.level}
          </span>
          <h1 className="text-2xl sm:text-3xl font-display font-bold">{course.title}</h1>
          <p className="text-sm text-slate-600 dark:text-slate-400">{course.description}</p>
          <p className="text-xs text-slate-500">
            Instructor: <strong>{course.instructor}</strong> • {lessons.length} Lessons • {course.durationHours}h
          </p>
        </div>

        <div className="shrink-0 space-y-3 min-w-[220px]">
          {enrollment ? (
            <div className="p-4 rounded-2xl bg-emerald-50/70 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800">
              <div className="flex justify-between text-xs font-semibold text-emerald-700 dark:text-emerald-300 mb-1.5">
                <span>Course Progress</span>
                <span>{enrollment.progressPercent}%</span>
              </div>
              <div className="w-full h-2.5 rounded-full bg-emerald-200/70 dark:bg-emerald-900 overflow-hidden">
                <div
                  className="h-full bg-emerald-600 rounded-full transition-all"
                  style={{ width: `${enrollment.progressPercent}%` }}
                />
              </div>
            </div>
          ) : (
            <button
              onClick={handleEnroll}
              className="w-full py-3 px-6 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-sm shadow-md"
            >
              Enroll in Course
            </button>
          )}
        </div>
      </div>

      {/* Lessons Split View */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="glass-card rounded-2xl p-5 space-y-2 h-fit">
          <h2 className="font-bold text-base mb-3 flex items-center gap-2">
            <BookOpen className="w-4 h-4 text-indigo-600" />
            <span>Course Lessons</span>
          </h2>
          {lessons.length === 0 ? (
            <p className="text-xs text-slate-500">No lessons added yet.</p>
          ) : (
            lessons.map((lesson, idx) => {
              const isDone = completedSet.has(String(lesson._id));
              const isActive = activeLesson?._id === lesson._id;
              return (
                <button
                  key={lesson._id}
                  onClick={() => setActiveLesson(lesson)}
                  className={`w-full text-left p-3 rounded-xl border transition-all flex items-start gap-3 ${
                    isActive
                      ? 'border-indigo-500 bg-indigo-50/70 dark:bg-indigo-950/50'
                      : 'border-transparent hover:bg-slate-100 dark:hover:bg-slate-800/60'
                  }`}
                >
                  {isDone ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  ) : (
                    <Circle className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
                  )}
                  <div className="min-w-0">
                    <p className="text-xs text-slate-400">{lesson.moduleTitle}</p>
                    <p className="text-sm font-semibold truncate">
                      {idx + 1}. {lesson.title}
                    </p>
                    <span className="text-[11px] text-slate-500 flex items-center gap-1 mt-0.5">
                      <Clock className="w-3 h-3" /> {lesson.durationMinutes} min
                    </span>
                  </div>
                </button>
              );
            })
          )}
        </div>

        <div className="lg:col-span-2 glass-card rounded-2xl p-6 sm:p-8">
          {activeLesson ? (
            <div className="space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-200 dark:border-slate-800">
                <div>
                  <span className="text-xs font-semibold text-indigo-600">{activeLesson.moduleTitle}</span>
                  <h2 className="text-xl sm:text-2xl font-display font-bold mt-0.5">{activeLesson.title}</h2>
                </div>
                {enrollment && (
                  <button
                    onClick={() => handleCompleteLesson(activeLesson._id)}
                    disabled={completedSet.has(String(activeLesson._id))}
                    className={`px-4 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 shrink-0 ${
                      completedSet.has(String(activeLesson._id))
                        ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300'
                        : 'bg-indigo-600 hover:bg-indigo-700 text-white'
                    }`}
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    <span>{completedSet.has(String(activeLesson._id)) ? 'Completed' : 'Mark Complete'}</span>
                  </button>
                )}
              </div>

              {activeLesson.summary && (
                <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-sm text-slate-600 dark:text-slate-300">
                  <strong>Lesson Summary:</strong> {activeLesson.summary}
                </div>
              )}

              <div className="prose dark:prose-invert max-w-none text-sm sm:text-base leading-relaxed text-slate-700 dark:text-slate-200 whitespace-pre-line">
                {activeLesson.content}
              </div>

              {!enrollment && (
                <div className="p-4 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 text-sm text-amber-800 dark:text-amber-200 flex items-center justify-between">
                  <span>Enroll in this course to track lesson completion and progress.</span>
                  <button onClick={handleEnroll} className="px-3 py-1.5 rounded-lg bg-amber-600 text-white text-xs font-semibold">
                    Enroll Now
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="py-16 text-center text-slate-500 flex flex-col items-center">
              <PlayCircle className="w-10 h-10 mb-2 opacity-50" />
              <p>Select a lesson from the left to begin studying.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
