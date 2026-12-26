import { Link } from 'react-router-dom';
import {
  BrainCircuit,
  FileText,
  Bot,
  Sparkles,
  BarChart3,
  BookOpen,
  ArrowRight,
  CheckCircle2,
  Github,
  Mail,
  Phone,
  Code2,
  Layers,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function HomePage() {
  const { user } = useAuth();

  const features = [
    {
      icon: FileText,
      title: 'PDF Study Material Ingestion',
      desc: 'Upload lecture notes or textbooks in PDF format and automatically extract structured text for AI analysis.',
      color: 'from-blue-500 to-cyan-500',
    },
    {
      icon: Sparkles,
      title: 'AI PDF Quiz Generator',
      desc: 'Generate MCQ, True/False, and Short-Answer quizzes with adjustable difficulty, live timer, and instant explanations.',
      color: 'from-indigo-500 to-violet-500',
    },
    {
      icon: Bot,
      title: 'Context-Aware AI Tutor',
      desc: 'Chat with an intelligent learning assistant that remembers conversation history and answers directly from your PDFs.',
      color: 'from-purple-500 to-pink-500',
    },
    {
      icon: BarChart3,
      title: 'ML Performance Prediction',
      desc: 'Scikit-learn Random Forest Regression analyzes quiz scores and course progress to forecast outcomes and flag support needs.',
      color: 'from-emerald-500 to-teal-500',
    },
    {
      icon: BookOpen,
      title: 'Structured Course Management',
      desc: 'Browse curated courses, enroll in one click, complete modular lessons, and track your real-time mastery.',
      color: 'from-amber-500 to-orange-500',
    },
    {
      icon: Layers,
      title: 'Personalized Recommendations',
      desc: 'Identify weak topics from quiz attempts and receive targeted course & study plan recommendations.',
      color: 'from-rose-500 to-red-500',
    },
  ];

  return (
    <div className="min-h-screen flex flex-col">
      {/* Hero Section */}
      <section className="relative overflow-hidden pt-16 pb-24 sm:pt-24 sm:pb-32">
        <div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-indigo-100 via-slate-50 to-white dark:from-indigo-950/40 dark:via-slate-950 dark:to-slate-950" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-indigo-50 dark:bg-indigo-950/70 border border-indigo-200 dark:border-indigo-800 text-indigo-700 dark:text-indigo-300 text-xs sm:text-sm font-semibold mb-6">
            <BrainCircuit className="w-4 h-4" />
            <span>MERN Stack + Python FastAPI + Scikit-Learn ML</span>
          </div>

          <h1 className="text-4xl sm:text-6xl font-display font-extrabold tracking-tight text-slate-900 dark:text-white max-w-4xl mx-auto leading-tight">
            Learn Smarter with{' '}
            <span className="bg-gradient-to-r from-indigo-600 via-violet-600 to-cyan-500 bg-clip-text text-transparent">
              AI-Powered Tutoring
            </span>{' '}
            &amp; Predictive Analytics
          </h1>

          <p className="mt-6 text-lg sm:text-xl text-slate-600 dark:text-slate-300 max-w-2xl mx-auto">
            Upload your study PDFs, generate adaptive quizzes in seconds, chat with a document-aware AI tutor, and predict your academic performance with real Machine Learning.
          </p>

          <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link
              to={user ? '/dashboard' : '/register'}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold shadow-lg shadow-indigo-500/25 transition-all"
            >
              <span>{user ? 'Go to Dashboard' : 'Start Learning Free'}</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              to={user ? '/courses' : '/login'}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 font-semibold transition-all"
            >
              <span>{user ? 'Explore Courses' : 'Sign In to Account'}</span>
            </Link>
          </div>

          <div className="mt-12 flex flex-wrap items-center justify-center gap-6 text-sm text-slate-500 dark:text-slate-400">
            <span className="flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-500" /> Instant PDF Quiz Generation
            </span>
            <span className="flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-500" /> Random Forest ML Predictor
            </span>
            <span className="flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-500" /> Role-Based Student &amp; Admin Portals
            </span>
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section className="py-20 bg-white dark:bg-slate-900/40 border-y border-slate-200/70 dark:border-slate-800/70">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-14">
            <h2 className="text-3xl sm:text-4xl font-display font-bold text-slate-900 dark:text-white">
              Everything You Need to Accelerate Mastery
            </h2>
            <p className="mt-3 text-slate-600 dark:text-slate-400">
              Built from the ground up for students and educators seeking measurable academic improvement.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((f) => {
              const Icon = f.icon;
              return (
                <div
                  key={f.title}
                  className="glass-card rounded-2xl p-6 hover:-translate-y-1 transition-all duration-200"
                >
                  <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${f.color} text-white flex items-center justify-center mb-4 shadow-md`}>
                    <Icon className="w-6 h-6" />
                  </div>
                  <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-2">{f.title}</h3>
                  <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">{f.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Meet the Developer Section */}
      <section id="developer" className="py-20">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-10">
            <span className="text-xs font-bold uppercase tracking-widest text-indigo-600 dark:text-indigo-400">
              Creator &amp; Architect
            </span>
            <h2 className="text-3xl sm:text-4xl font-display font-bold text-slate-900 dark:text-white mt-2">
              Meet the Developer
            </h2>
          </div>

          <div className="relative rounded-3xl overflow-hidden border border-indigo-200/80 dark:border-indigo-900/70 bg-gradient-to-br from-white via-indigo-50/40 to-violet-50/60 dark:from-slate-900 dark:via-slate-900 dark:to-indigo-950/40 p-8 sm:p-10 shadow-xl">
            <div className="flex flex-col md:flex-row items-center gap-8">
              <div className="w-28 h-28 sm:w-32 sm:h-32 rounded-2xl bg-gradient-to-br from-indigo-600 to-violet-600 flex items-center justify-center text-white shadow-lg shadow-indigo-500/30 shrink-0">
                <Code2 className="w-14 h-14" />
              </div>

              <div className="flex-1 text-center md:text-left">
                <h3 className="text-2xl sm:text-3xl font-display font-bold text-slate-900 dark:text-white">
                  Shahil Kumar
                </h3>
                <p className="text-indigo-600 dark:text-indigo-400 font-semibold mt-1">
                  Full-Stack MERN Stack Developer
                </p>
                <p className="mt-3 text-sm sm:text-base text-slate-600 dark:text-slate-300 max-w-2xl">
                  Original architect and developer of the AI-Powered Smart Learning Management System—combining MongoDB, Express, React, Node.js, and Python FastAPI ML microservices into a cohesive educational platform.
                </p>

                <div className="mt-6 flex flex-wrap items-center justify-center md:justify-start gap-3">
                  <a
                    href="https://github.com/kumarshahial-pixel"
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-900 dark:bg-slate-800 text-white hover:bg-slate-800 dark:hover:bg-slate-700 text-sm font-medium transition-colors"
                  >
                    <Github className="w-4 h-4" />
                    <span>github.com/kumarshahial-pixel</span>
                  </a>

                  <a
                    href="mailto:kumarshahial@gmail.com"
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium transition-colors"
                  >
                    <Mail className="w-4 h-4" />
                    <span>kumarshahial@gmail.com</span>
                  </a>

                  <a
                    href="tel:7482933897"
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-200 text-sm font-medium transition-colors"
                  >
                    <Phone className="w-4 h-4 text-emerald-600" />
                    <span>7482933897</span>
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
