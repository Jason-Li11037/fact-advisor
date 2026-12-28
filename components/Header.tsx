import React from 'react';
import { RotateCcw, Scale } from 'lucide-react';

export const Header: React.FC<{ onReset: () => void }> = ({ onReset }) => (
  <header className="bg-white border-b border-slate-200 flex-shrink-0">
    <div className="max-w-4xl mx-auto px-4 h-16 flex items-center justify-between">
      <span className="flex items-center gap-2 text-primary font-bold text-xl">
        <span className="bg-primary text-white p-1.5 rounded-lg"><Scale className="w-5 h-5" /></span>
        Fact Advisor
      </span>
      <button onClick={onReset} className="flex items-center gap-2 text-slate-700 px-3 py-2 rounded-lg hover:bg-slate-100">
        <RotateCcw className="w-4 h-4" />Start over
      </button>
    </div>
  </header>
);
