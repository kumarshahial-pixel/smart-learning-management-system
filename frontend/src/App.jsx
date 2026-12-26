import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import { ToastProvider } from './context/ToastContext';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import ProtectedRoute from './components/ProtectedRoute';

import HomePage from './pages/HomePage';
import RegisterPage from './pages/RegisterPage';
import LoginPage from './pages/LoginPage';
import StudentDashboardPage from './pages/StudentDashboardPage';
import AIChatbotPage from './pages/AIChatbotPage';
import PDFUploadPage from './pages/PDFUploadPage';
import QuizGeneratorPage from './pages/QuizGeneratorPage';
import QuizAttemptPage from './pages/QuizAttemptPage';
import QuizResultsPage from './pages/QuizResultsPage';
import CoursesPage from './pages/CoursesPage';
import CourseDetailsPage from './pages/CourseDetailsPage';
import RecommendationsPage from './pages/RecommendationsPage';
import AnalyticsPage from './pages/AnalyticsPage';
import ProfilePage from './pages/ProfilePage';
import AdminDashboardPage from './pages/AdminDashboardPage';
import AdminCoursesPage from './pages/AdminCoursesPage';
import AdminStudentsPage from './pages/AdminStudentsPage';
import AboutPage from './pages/AboutPage';
import ContactPage from './pages/ContactPage';
import NotFoundPage from './pages/NotFoundPage';

export default function App() {
  return (
    <ThemeProvider>
      <ToastProvider>
        <AuthProvider>
          <BrowserRouter>
            <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100">
              <Navbar />
              <main className="flex-1">
                <Routes>
                  <Route path="/" element={<HomePage />} />
                  <Route path="/register" element={<RegisterPage />} />
                  <Route path="/login" element={<LoginPage />} />
                  <Route path="/about" element={<AboutPage />} />
                  <Route path="/contact" element={<ContactPage />} />

                  <Route path="/dashboard" element={<ProtectedRoute><StudentDashboardPage /></ProtectedRoute>} />
                  <Route path="/chatbot" element={<ProtectedRoute><AIChatbotPage /></ProtectedRoute>} />
                  <Route path="/upload-pdf" element={<ProtectedRoute><PDFUploadPage /></ProtectedRoute>} />
                  <Route path="/quiz-generator" element={<ProtectedRoute><QuizGeneratorPage /></ProtectedRoute>} />
                  <Route path="/quiz/:quizId" element={<ProtectedRoute><QuizAttemptPage /></ProtectedRoute>} />
                  <Route path="/quiz-results" element={<ProtectedRoute><QuizResultsPage /></ProtectedRoute>} />
                  <Route path="/quiz-results/:attemptId" element={<ProtectedRoute><QuizResultsPage /></ProtectedRoute>} />
                  <Route path="/courses" element={<ProtectedRoute><CoursesPage /></ProtectedRoute>} />
                  <Route path="/courses/:id" element={<ProtectedRoute><CourseDetailsPage /></ProtectedRoute>} />
                  <Route path="/recommendations" element={<ProtectedRoute><RecommendationsPage /></ProtectedRoute>} />
                  <Route path="/analytics" element={<ProtectedRoute><AnalyticsPage /></ProtectedRoute>} />
                  <Route path="/profile" element={<ProtectedRoute><ProfilePage /></ProtectedRoute>} />

                  <Route path="/admin" element={<ProtectedRoute adminOnly><AdminDashboardPage /></ProtectedRoute>} />
                  <Route path="/admin/courses" element={<ProtectedRoute adminOnly><AdminCoursesPage /></ProtectedRoute>} />
                  <Route path="/admin/students" element={<ProtectedRoute adminOnly><AdminStudentsPage /></ProtectedRoute>} />

                  <Route path="*" element={<NotFoundPage />} />
                </Routes>
              </main>
              <Footer />
            </div>
          </BrowserRouter>
        </AuthProvider>
      </ToastProvider>
    </ThemeProvider>
  );
}
