import { useEffect, useState } from 'react';
import { Users, FileText, Trash2, CheckCircle2, Ban } from 'lucide-react';
import axiosClient from '../api/axiosClient';
import { useToast } from '../context/ToastContext';

export default function AdminStudentsPage() {
  const { addToast } = useToast();
  const [students, setStudents] = useState([]);
  const [pdfs, setPdfs] = useState([]);

  const loadData = async () => {
    try {
      const [studRes, pdfRes] = await Promise.all([
        axiosClient.get('/admin/students'),
        axiosClient.get('/admin/pdfs'),
      ]);
      setStudents(studRes.data.students || []);
      setPdfs(pdfRes.data.pdfs || []);
    } catch {
      addToast('Failed to load student data', 'error');
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleToggleStatus = async (id) => {
    try {
      const { data } = await axiosClient.patch(`/admin/students/${id}/toggle-status`);
      addToast(data.message, 'info');
      loadData();
    } catch {
      addToast('Failed to update status', 'error');
    }
  };

  const handleDeletePdf = async (id) => {
    try {
      await axiosClient.delete(`/admin/pdfs/${id}`);
      addToast('PDF resource removed', 'info');
      loadData();
    } catch {
      addToast('Failed to delete PDF', 'error');
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <div>
        <h1 className="text-2xl sm:text-3xl font-display font-bold">Student &amp; Resource Management</h1>
        <p className="text-sm text-slate-500 mt-1">Monitor student performance, account status, and uploaded PDF resources.</p>
      </div>

      {/* Students Table */}
      <div className="glass-card rounded-2xl p-6 overflow-x-auto">
        <h2 className="font-bold text-lg mb-4 flex items-center gap-2">
          <Users className="w-5 h-5 text-indigo-600" /> Registered Students ({students.length})
        </h2>
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-slate-200 dark:border-slate-800 text-xs uppercase text-slate-500">
              <th className="py-3 pr-4">Name</th>
              <th className="py-3 pr-4">Email</th>
              <th className="py-3 pr-4">Courses</th>
              <th className="py-3 pr-4">Quizzes</th>
              <th className="py-3 pr-4">Avg Score</th>
              <th className="py-3 pr-4">Status</th>
              <th className="py-3">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
            {students.map((s) => (
              <tr key={s._id}>
                <td className="py-3 pr-4 font-semibold">{s.name}</td>
                <td className="py-3 pr-4 text-slate-500">{s.email}</td>
                <td className="py-3 pr-4">{s.enrollmentsCount}</td>
                <td className="py-3 pr-4">{s.quizzesTaken}</td>
                <td className="py-3 pr-4 font-bold text-indigo-600">{s.avgScore}%</td>
                <td className="py-3 pr-4">
                  <span
                    className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                      s.isActive
                        ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300'
                        : 'bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-300'
                    }`}
                  >
                    {s.isActive ? <CheckCircle2 className="w-3 h-3" /> : <Ban className="w-3 h-3" />}
                    {s.isActive ? 'Active' : 'Suspended'}
                  </span>
                </td>
                <td className="py-3">
                  <button
                    onClick={() => handleToggleStatus(s._id)}
                    className="px-3 py-1 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-medium hover:bg-slate-100 dark:hover:bg-slate-800"
                  >
                    {s.isActive ? 'Suspend' : 'Activate'}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Uploaded PDFs */}
      <div className="glass-card rounded-2xl p-6">
        <h2 className="font-bold text-lg mb-4 flex items-center gap-2">
          <FileText className="w-5 h-5 text-violet-600" /> Uploaded Learning Resources ({pdfs.length})
        </h2>
        {pdfs.length === 0 ? (
          <p className="text-sm text-slate-500">No PDFs uploaded by students yet.</p>
        ) : (
          <div className="divide-y divide-slate-200 dark:divide-slate-800">
            {pdfs.map((p) => (
              <div key={p._id} className="py-3 flex items-center justify-between gap-4">
                <div>
                  <p className="font-semibold text-sm">{p.title}</p>
                  <p className="text-xs text-slate-500">
                    Uploaded by {p.uploadedBy?.name || 'Student'} • {p.pageCount} pages • {p.wordCount} words
                  </p>
                </div>
                <button
                  onClick={() => handleDeletePdf(p._id)}
                  className="p-2 rounded-lg text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
