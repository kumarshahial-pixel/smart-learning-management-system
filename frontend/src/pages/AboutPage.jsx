import { BrainCircuit, Cpu, Database, ShieldCheck } from 'lucide-react';

export default function AboutPage() {
  const pillars = [
    {
      icon: BrainCircuit,
      title: 'AI-First Pedagogy',
      desc: 'Converts static PDF study notes into interactive quizzes and personalized tutoring conversations.',
    },
    {
      icon: Cpu,
      title: 'Real Machine Learning',
      desc: 'Uses scikit-learn Random Forest Regression in Python FastAPI to predict academic readiness from real activity.',
    },
    {
      icon: Database,
      title: 'Scalable MERN Core',
      desc: 'Built on MongoDB, Express.js, React, and Node.js with clean MVC separation and RESTful APIs.',
    },
    {
      icon: ShieldCheck,
      title: 'Security by Design',
      desc: 'JWT authentication, bcryptjs password hashing, role-based access control, and strict PDF file validation.',
    },
  ];

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-12">
      <div className="text-center max-w-2xl mx-auto">
        <h1 className="text-3xl sm:text-4xl font-display font-bold">About SmartLearn AI</h1>
        <p className="mt-4 text-slate-600 dark:text-slate-400">
          SmartLearn AI is an end-to-end AI-Powered Smart Learning Management System designed and developed by{' '}
          <strong className="text-slate-900 dark:text-white">Shahil Kumar</strong> to bridge traditional course delivery with adaptive AI tutoring and data-driven performance insights.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {pillars.map((p) => {
          const Icon = p.icon;
          return (
            <div key={p.title} className="glass-card rounded-2xl p-6">
              <div className="w-11 h-11 rounded-xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 flex items-center justify-center mb-4">
                <Icon className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold mb-2">{p.title}</h3>
              <p className="text-sm text-slate-600 dark:text-slate-400">{p.desc}</p>
            </div>
          );
        })}
      </div>
    </div>
  );
}
