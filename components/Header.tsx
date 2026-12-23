import React from 'react';
import { Sparkles } from 'lucide-react';

export const Header: React.FC = () => {
  return (
    <header className="bg-white border-b border-slate-200 sticky top-0 z-50">
      <div className="max-w-4xl mx-auto px-4 h-16 flex items-center justify-between">
        <div className="flex items-center space-x-2 text-primary font-bold text-xl cursor-pointer" onClick={() => window.location.reload()}>
          <div className="bg-primary text-white p-1.5 rounded-lg">
            <Sparkles className="w-5 h-5" />
          </div>
          <span>Veritas AI</span>
        </div>
        <div className="text-xs font-medium text-slate-500 bg-slate-100 px-3 py-1 rounded-full flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
          Gemini 3 + Code Interpreter
        </div>
      </div>
    </header>
  );
};