import React from 'react';
import { Scale } from 'lucide-react';

export const Header: React.FC<{ onReset: () => void }> = ({ onReset }) => (
  <header className="bg-white border-b border-slate-200 sticky top-0 z-50">
    <div className="max-w-4xl mx-auto px-4 h-16 flex items-center justify-between">
      <button className="flex items-center space-x-2 text-primary font-bold text-xl" onClick={onReset}>
        <span className="bg-primary text-white p-1.5 rounded-lg"><Scale className="w-5 h-5" /></span>
        <span>Fact Advisor</span>
      </button>
      <span className="text-xs font-medium text-amber-900 bg-amber-100 px-3 py-1 rounded-full">Demo · sample plans</span>
    </div>
  </header>
);
