import { Link } from 'react-router-dom';
import { BrainCircuit, Github, Mail, Phone } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-start">
          <div>
            <Link to="/" className="flex items-center gap-2 mb-3">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-600 to-violet-600 flex items-center justify-center text-white">
                <BrainCircuit className="w-4 h-4" />
              </div>
              <span className="font-display font-bold text-base">SmartLearn AI</span>
            </Link>
            <p className="text-sm text-slate-500 dark:text-slate-400 max-w-xs">
              AI-Powered Smart Learning Management System combining MERN architecture with Python FastAPI & Scikit-Learn intelligence.
            </p>
          </div>

          <div className="flex flex-wrap gap-6 text-sm text-slate-600 dark:text-slate-400">
            <div className="space-y-2">
              <p className="font-semibold text-slate-900 dark:text-slate-100">Platform</p>
              <Link to="/courses" className="block hover:text-indigo-600">Courses</Link>
              <Link to="/quiz-generator" className="block hover:text-indigo-600">AI Quiz Generator</Link>
              <Link to="/chatbot" className="block hover:text-indigo-600">AI Tutor</Link>
            </div>
            <div className="space-y-2">
              <p className="font-semibold text-slate-900 dark:text-slate-100">Company</p>
              <Link to="/about" className="block hover:text-indigo-600">About Us</Link>
              <Link to="/contact" className="block hover:text-indigo-600">Contact</Link>
              <Link to="/analytics" className="block hover:text-indigo-600">ML Analytics</Link>
            </div>
          </div>

          <div className="space-y-2 text-sm text-slate-600 dark:text-slate-400">
            <p className="font-semibold text-slate-900 dark:text-slate-100">Developer Contact</p>
            <div className="flex items-center gap-3 pt-1">
              <a
                href="https://github.com/kumarshahial-pixel"
                target="_blank"
                rel="noreferrer"
                className="p-2 rounded-lg bg-slate-100 dark:bg-slate-900 hover:text-indigo-600 transition-colors"
                aria-label="GitHub"
              >
                <Github className="w-4 h-4" />
              </a>
              <a
                href="mailto:kumarshahial@gmail.com"
                className="p-2 rounded-lg bg-slate-100 dark:bg-slate-900 hover:text-indigo-600 transition-colors"
                aria-label="Email"
              >
                <Mail className="w-4 h-4" />
              </a>
              <a
                href="tel:7482933897"
                className="p-2 rounded-lg bg-slate-100 dark:bg-slate-900 hover:text-indigo-600 transition-colors"
                aria-label="Phone"
              >
                <Phone className="w-4 h-4" />
              </a>
            </div>
          </div>
        </div>

        <div className="mt-8 pt-6 border-t border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs sm:text-sm text-slate-500 dark:text-slate-400">
          <p className="font-medium text-slate-700 dark:text-slate-300">
            Designed &amp; Developed by Shahil Kumar | Full-Stack MERN Stack Developer
          </p>
          <p>&copy; {new Date().getFullYear()} SmartLearn AI. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
}
