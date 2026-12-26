import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { FileUp, FileText, Trash2, Sparkles, Eye, Loader2 } from 'lucide-react';
import axiosClient from '../api/axiosClient';
import { useToast } from '../context/ToastContext';
import { EmptyState } from '../components/SkeletonCard';

export default function PDFUploadPage() {
  const { addToast } = useToast();
  const navigate = useNavigate();

  const [pdfs, setPdfs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [title, setTitle] = useState('');
  const [subject, setSubject] = useState('Computer Science');
  const [file, setFile] = useState(null);
  const [previewPdf, setPreviewPdf] = useState(null);

  const fetchPdfs = async () => {
    try {
      const { data } = await axiosClient.get('/pdfs');
      setPdfs(data.pdfs || []);
    } catch {
      addToast('Failed to load uploaded PDFs', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPdfs();
  }, []);

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!file) {
      addToast('Please select a PDF file first', 'error');
      return;
    }

    const formData = new FormData();
    formData.append('file', file);
    if (title.trim()) formData.append('title', title.trim());
    formData.append('subject', subject);

    setUploading(true);
    try {
      const { data } = await axiosClient.post('/pdfs/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      addToast('PDF uploaded and text extracted!', 'success');
      setPdfs((prev) => [data.pdf, ...prev]);
      setFile(null);
      setTitle('');
    } catch (err) {
      addToast(err.response?.data?.message || 'PDF upload failed', 'error');
    } finally {
      setUploading(false);
    }
  };

  const handlePreview = async (id) => {
    try {
      const { data } = await axiosClient.get(`/pdfs/${id}`);
      setPreviewPdf(data.pdf);
    } catch {
      addToast('Failed to fetch extracted text', 'error');
    }
  };

  const handleDelete = async (id) => {
    try {
      await axiosClient.delete(`/pdfs/${id}`);
      setPdfs((prev) => prev.filter((p) => p._id !== id));
      if (previewPdf?._id === id) setPreviewPdf(null);
      addToast('PDF deleted', 'info');
    } catch {
      addToast('Delete failed', 'error');
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <div>
        <h1 className="text-2xl sm:text-3xl font-display font-bold">Study Material PDFs</h1>
        <p className="text-sm text-slate-500 mt-1">
          Upload lecture notes or textbooks. Our Python FastAPI service extracts text for AI quizzes and tutoring.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Upload Form */}
        <form onSubmit={handleUpload} className="glass-card rounded-2xl p-6 space-y-4 h-fit">
          <h2 className="text-lg font-bold flex items-center gap-2">
            <FileUp className="w-5 h-5 text-indigo-600" />
            <span>Upload New PDF</span>
          </h2>

          <div>
            <label className="block text-sm font-medium mb-1">Document Title</label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Neural Networks Lecture 4"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Subject</label>
            <select
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm"
            >
              <option>Computer Science</option>
              <option>Artificial Intelligence</option>
              <option>Web Development</option>
              <option>Data Science</option>
              <option>Mathematics</option>
              <option>General</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">PDF File (Max 10MB)</label>
            <input
              type="file"
              accept="application/pdf,.pdf"
              onChange={(e) => setFile(e.target.files[0])}
              className="w-full text-sm file:mr-3 file:py-2 file:px-4 file:rounded-xl file:border-0 file:bg-indigo-50 file:text-indigo-700 dark:file:bg-indigo-950 dark:file:text-indigo-300 file:font-semibold"
            />
          </div>

          <button
            type="submit"
            disabled={uploading}
            className="w-full py-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white font-semibold text-sm flex items-center justify-center gap-2"
          >
            {uploading ? <Loader2 className="w-4 h-4 animate-spin" /> : <FileUp className="w-4 h-4" />}
            <span>{uploading ? 'Extracting Text...' : 'Upload & Extract PDF'}</span>
          </button>
        </form>

        {/* Uploaded List */}
        <div className="lg:col-span-2 space-y-4">
          {loading ? (
            <div className="glass-card rounded-2xl p-8 text-center text-sm text-slate-500">Loading PDFs...</div>
          ) : pdfs.length === 0 ? (
            <EmptyState
              icon={FileText}
              title="No PDFs uploaded yet"
              description="Upload your first PDF study document on the left to extract text and generate AI quizzes."
            />
          ) : (
            pdfs.map((pdf) => (
              <div key={pdf._id} className="glass-card rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-start gap-3">
                  <div className="w-11 h-11 rounded-xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 flex items-center justify-center shrink-0">
                    <FileText className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-bold text-slate-900 dark:text-white">{pdf.title}</h3>
                    <p className="text-xs text-slate-500 mt-0.5">
                      {pdf.subject} • {pdf.pageCount} page(s) • {pdf.wordCount} words
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    onClick={() => handlePreview(pdf._id)}
                    className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium flex items-center gap-1 hover:bg-slate-100 dark:hover:bg-slate-800"
                  >
                    <Eye className="w-3.5 h-3.5" /> Text
                  </button>
                  <button
                    onClick={() => navigate(`/quiz-generator?pdfId=${pdf._id}`)}
                    className="px-3 py-1.5 rounded-lg bg-indigo-600 text-white text-xs font-semibold flex items-center gap-1 hover:bg-indigo-700"
                  >
                    <Sparkles className="w-3.5 h-3.5" /> Generate Quiz
                  </button>
                  <button
                    onClick={() => handleDelete(pdf._id)}
                    className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40"
                    title="Delete PDF"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))
          )}

          {previewPdf && (
            <div className="glass-card rounded-2xl p-6 space-y-2">
              <div className="flex items-center justify-between">
                <h3 className="font-bold text-sm">Extracted Text Preview: {previewPdf.title}</h3>
                <button onClick={() => setPreviewPdf(null)} className="text-xs text-slate-500 hover:underline">
                  Close
                </button>
              </div>
              <pre className="text-xs text-slate-600 dark:text-slate-300 whitespace-pre-wrap max-h-60 overflow-y-auto bg-slate-50 dark:bg-slate-900 p-4 rounded-xl border border-slate-200 dark:border-slate-800">
                {previewPdf.extractedText || 'No selectable text found in this PDF.'}
              </pre>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
