import React from 'react';
import type { Mentioned } from '../lib/chat.ts';

/** The decision problem read from the question: what is stated, what is ambiguous, what is missing. */
export const Template: React.FC<{ mentioned: Mentioned }> = ({ mentioned: m }) => {
  const rows: [string, string, 'Stated' | 'Ambiguous' | 'Missing'][] = [
    ['Decision', 'Choose a Medicare plan', 'Stated'],
    ...(m.doctor ? [['Doctor', 'Keep seeing the same doctor; which doctor?', 'Ambiguous'] as [string, string, 'Ambiguous']] : []),
    ...(m.daycare ? [['Day care', `Keep the same center${m.visits ? `, ${m.visits}` : ''}; which center?`, 'Ambiguous'] as [string, string, 'Ambiguous']] : []),
    ['ZIP code', 'Decides which plans are available', 'Missing'],
    ['Medicare and Medicaid', 'Decides which plans you may join', 'Missing'],
    ['Medications', 'Decides which plans cover them', 'Missing'],
  ];
  const tone = { Stated: 'text-emerald-800 bg-emerald-50', Ambiguous: 'text-amber-900 bg-amber-50', Missing: 'text-slate-700 bg-slate-100' };
  return <>
    <p className="mb-3">Here is what I understood, and what I still need to know.</p>
    <dl>{rows.map(([k, v, s]) => (
      <div key={k} className="flex items-baseline gap-4 py-2 border-t border-slate-100">
        <dt className="w-28 sm:w-44 flex-shrink-0 text-slate-600">{k}</dt><dd className="flex-1 min-w-0">{v}</dd>
        <dd className={`text-sm px-2 py-0.5 rounded ${tone[s]}`}>{s}</dd>
      </div>
    ))}</dl>
  </>;
};
