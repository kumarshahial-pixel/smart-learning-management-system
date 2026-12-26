import { useState } from 'react';
import { Mail, Phone, Github, Send } from 'lucide-react';
import { useToast } from '../context/ToastContext';

export default function ContactPage() {
  const { addToast } = useToast();
  const [form, setForm] = useState({ name: '', email: '', message: '' });

  const handleSubmit = (e) => {
    e.preventDefault();
    addToast('Thank you! Your message has been recorded.', 'success');
    setForm({ name: '', email: '', message: '' });
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
      <div className="text-center mb-12">
        <h1 className="text-3xl sm:text-4xl font-display font-bold">Contact Us</h1>
        <p className="mt-2 text-slate-600 dark:text-slate-400">
          Have questions about SmartLearn AI? Reach out directly to the developer.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="glass-card rounded-2xl p-8 space-y-6">
          <h2 className="text-xl font-bold">Developer Details</h2>
          <div className="space-y-4 text-sm">
            <a href="mailto:kumarshahial@gmail.com" className="flex items-center gap-3 hover:text-indigo-600">
              <Mail className="w-5 h-5 text-indigo-600" />
              <span>kumarshahial@gmail.com</span>
            </a>
            <a href="tel:7482933897" className="flex items-center gap-3 hover:text-indigo-600">
              <Phone className="w-5 h-5 text-emerald-600" />
              <span>7482933897</span>
            </a>
            <a
              href="https://github.com/kumarshahial-pixel"
              target="_blank"
              rel="noreferrer"
              className="flex items-center gap-3 hover:text-indigo-600"
            >
              <Github className="w-5 h-5" />
              <span>github.com/kumarshahial-pixel</span>
            </a>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="glass-card rounded-2xl p-8 space-y-4">
          <h2 className="text-xl font-bold">Send a Message</h2>
          <input
            type="text"
            required
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            placeholder="Your Name"
            className="w-full px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm"
          />
          <input
            type="email"
            required
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            placeholder="Your Email"
            className="w-full px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm"
          />
          <textarea
            rows={4}
            required
            value={form.message}
            onChange={(e) => setForm({ ...form, message: e.target.value })}
            placeholder="How can we help?"
            className="w-full px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm"
          />
          <button
            type="submit"
            className="w-full py-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold flex items-center justify-center gap-2 text-sm"
          >
            <Send className="w-4 h-4" />
            <span>Send Message</span>
          </button>
        </form>
      </div>
    </div>
  );
}
