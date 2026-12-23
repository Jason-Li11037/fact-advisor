import React from 'react';
import { Activity, Terminal } from 'lucide-react';

export const Hero: React.FC = () => {
  return (
    <div className="mb-12 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <div className="text-center mb-10">
        <h1 className="text-4xl md:text-5xl font-extrabold text-slate-900 mb-4 tracking-tight">
          Fact Check with <span className="text-primary">Proof</span>
        </h1>
        <p className="text-lg text-slate-600 max-w-xl mx-auto">
          The only AI that doesn't just read the internet—it runs the code.
        </p>
      </div>

      <div className="grid md:grid-cols-2 gap-4 max-w-2xl mx-auto">
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm hover:shadow-md transition-shadow flex flex-col items-center text-center group">
          <div className="bg-blue-50 p-3 rounded-full text-blue-600 mb-3 group-hover:scale-110 transition-transform">
            <Activity className="w-6 h-6" />
          </div>
          <h3 className="font-bold text-slate-900 mb-2">Generates Evidence</h3>
          <p className="text-sm text-slate-500 leading-relaxed">
            We don't just cite opinions. We analyze raw data patterns and statistically verify claims using official datasets.
          </p>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm hover:shadow-md transition-shadow flex flex-col items-center text-center group">
          <div className="bg-emerald-50 p-3 rounded-full text-emerald-600 mb-3 group-hover:scale-110 transition-transform">
            <Terminal className="w-6 h-6" />
          </div>
          <h3 className="font-bold text-slate-900 mb-2">Verifies AI Algorithms</h3>
          <p className="text-sm text-slate-500 leading-relaxed">
            Unlike standard LLMs, we clone GitHub repos, build environments, and run test data to audit model reproducibility.
          </p>
        </div>
      </div>
    </div>
  );
};