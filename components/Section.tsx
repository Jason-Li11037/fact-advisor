import React from 'react';

export const Section: React.FC<{ step: number; title: string; intro: string; children: React.ReactNode }> = ({ step, title, intro, children }) => (
  <section className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 md:p-8 mb-6">
    <div className="flex items-start gap-3 mb-5">
      <span className="flex-shrink-0 w-8 h-8 rounded-full bg-primary text-white font-bold flex items-center justify-center">{step}</span>
      <div>
        <h2 className="text-xl font-bold text-slate-900">{title}</h2>
        <p className="text-slate-600">{intro}</p>
      </div>
    </div>
    {children}
  </section>
);
