import { useEffect, useState, useRef } from 'react';
import { Bot, Send, Plus, Trash2, FileText, User as UserIcon, Loader2 } from 'lucide-react';
import axiosClient from '../api/axiosClient';
import { useToast } from '../context/ToastContext';

export default function AIChatbotPage() {
  const { addToast } = useToast();
  const [sessions, setSessions] = useState([]);
  const [activeSession, setActiveSession] = useState(null);
  const [pdfs, setPdfs] = useState([]);
  const [selectedPdfId, setSelectedPdfId] = useState('');
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const bottomRef = useRef(null);

  const loadInitial = async () => {
    try {
      const [sessRes, pdfRes] = await Promise.all([
        axiosClient.get('/chat/sessions'),
        axiosClient.get('/pdfs'),
      ]);
      setSessions(sessRes.data.sessions || []);
      setPdfs(pdfRes.data.pdfs || []);
      if (sessRes.data.sessions?.length > 0 && !activeSession) {
        setActiveSession(sessRes.data.sessions[0]);
      }
    } catch {
      addToast('Failed to load chat history', 'error');
    }
  };

  useEffect(() => {
    loadInitial();
  }, []);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [activeSession?.messages]);

  const handleSend = async (e) => {
    e.preventDefault();
    if (!input.trim() || sending) return;

    const userMsg = input.trim();
    setInput('');
    setSending(true);

    try {
      const { data } = await axiosClient.post('/chat/message', {
        sessionId: activeSession?._id || null,
        message: userMsg,
        pdfId: selectedPdfId || activeSession?.pdfDocument?._id || null,
      });
      setActiveSession(data.session);
      setSessions((prev) => {
        const exists = prev.some((s) => s._id === data.session._id);
        if (exists) {
          return prev.map((s) => (s._id === data.session._id ? data.session : s));
        }
        return [data.session, ...prev];
      });
    } catch (err) {
      addToast(err.response?.data?.message || 'AI Tutor could not respond', 'error');
    } finally {
      setSending(false);
    }
  };

  const handleNewChat = () => {
    setActiveSession(null);
    setSelectedPdfId('');
  };

  const handleDeleteSession = async (id, e) => {
    e.stopPropagation();
    try {
      await axiosClient.delete(`/chat/sessions/${id}`);
      setSessions((prev) => prev.filter((s) => s._id !== id));
      if (activeSession?._id === id) {
        setActiveSession(null);
      }
      addToast('Chat session deleted', 'info');
    } catch {
      addToast('Failed to delete session', 'error');
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 h-[calc(100vh-5rem)] flex flex-col">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
        <div>
          <h1 className="text-2xl font-display font-bold flex items-center gap-2">
            <Bot className="w-6 h-6 text-indigo-600" />
            <span>AI Learning Assistant</span>
          </h1>
          <p className="text-xs text-slate-500">Ask academic questions or ground answers in your uploaded PDF documents.</p>
        </div>

        <div className="flex items-center gap-2">
          <FileText className="w-4 h-4 text-slate-400" />
          <select
            value={selectedPdfId}
            onChange={(e) => setSelectedPdfId(e.target.value)}
            className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs sm:text-sm"
          >
            <option value="">General Academic Mode (No PDF)</option>
            {pdfs.map((p) => (
              <option key={p._id} value={p._id}>
                PDF: {p.title}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="flex-1 grid grid-cols-1 lg:grid-cols-4 gap-5 min-h-0">
        {/* Sidebar Sessions */}
        <div className="glass-card rounded-2xl p-4 flex flex-col min-h-0">
          <button
            onClick={handleNewChat}
            className="w-full py-2.5 px-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold flex items-center justify-center gap-2 mb-3"
          >
            <Plus className="w-4 h-4" />
            <span>New Chat</span>
          </button>

          <div className="flex-1 overflow-y-auto space-y-1.5">
            {sessions.length === 0 ? (
              <p className="text-xs text-slate-400 text-center py-6">No previous conversations yet.</p>
            ) : (
              sessions.map((s) => (
                <div
                  key={s._id}
                  onClick={() => setActiveSession(s)}
                  className={`group flex items-center justify-between p-2.5 rounded-xl cursor-pointer text-sm transition-colors ${
                    activeSession?._id === s._id
                      ? 'bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 font-medium'
                      : 'hover:bg-slate-100 dark:hover:bg-slate-800/70'
                  }`}
                >
                  <span className="truncate pr-2">{s.title}</span>
                  <button
                    onClick={(e) => handleDeleteSession(s._id, e)}
                    className="opacity-0 group-hover:opacity-100 text-slate-400 hover:text-rose-500"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Chat Area */}
        <div className="lg:col-span-3 glass-card rounded-2xl flex flex-col min-h-0 overflow-hidden">
          <div className="flex-1 overflow-y-auto p-5 space-y-4">
            {!activeSession || activeSession.messages?.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center max-w-md mx-auto">
                <div className="w-14 h-14 rounded-2xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 flex items-center justify-center mb-4">
                  <Bot className="w-7 h-7" />
                </div>
                <h3 className="text-lg font-bold">How can I help you study today?</h3>
                <p className="text-sm text-slate-500 mt-1">
                  Ask about Machine Learning, MERN architecture, or select an uploaded PDF above to ask document-specific questions.
                </p>
              </div>
            ) : (
              activeSession.messages.map((msg, idx) => (
                <div
                  key={idx}
                  className={`flex gap-3 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  {msg.role === 'assistant' && (
                    <div className="w-8 h-8 rounded-lg bg-indigo-600 text-white flex items-center justify-center shrink-0">
                      <Bot className="w-4 h-4" />
                    </div>
                  )}
                  <div
                    className={`max-w-[80%] rounded-2xl px-4 py-3 text-sm whitespace-pre-wrap leading-relaxed ${
                      msg.role === 'user'
                        ? 'bg-indigo-600 text-white rounded-br-none'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-100 rounded-bl-none'
                    }`}
                  >
                    {msg.content}
                  </div>
                  {msg.role === 'user' && (
                    <div className="w-8 h-8 rounded-lg bg-slate-200 dark:bg-slate-700 flex items-center justify-center shrink-0">
                      <UserIcon className="w-4 h-4" />
                    </div>
                  )}
                </div>
              ))
            )}
            {sending && (
              <div className="flex items-center gap-2 text-sm text-slate-500">
                <Loader2 className="w-4 h-4 animate-spin text-indigo-600" />
                <span>AI Tutor is thinking...</span>
              </div>
            )}
            <div ref={bottomRef} />
          </div>

          <form onSubmit={handleSend} className="p-4 border-t border-slate-200 dark:border-slate-800 flex gap-2">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask a question about your course or PDF..."
              className="flex-1 px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm outline-none focus:ring-2 focus:ring-indigo-500"
            />
            <button
              type="submit"
              disabled={sending || !input.trim()}
              className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white font-semibold text-sm flex items-center gap-2"
            >
              <Send className="w-4 h-4" />
              <span className="hidden sm:inline">Send</span>
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
