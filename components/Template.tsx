import React from 'react';
import { Check, CircleDashed, CircleHelp } from 'lucide-react';
import type { Mentioned } from '../lib/chat.ts';

/** The decision problem read from the question: what is stated, what is ambiguous, what is missing. */
export const Template: React.FC<{ mentioned: Mentioned }> = ({ mentioned: m }) => {
  type Row = [string, string, 'Stated' | 'Ambiguous' | 'Missing'];
  const rows: Row[] = [
    ['Decision', 'Choose a Medicare plan', 'Stated'],
    ...(m.doctor ? [['Doctor', 'Keep the same one. Which doctor?', 'Ambiguous'] as Row] : []),
    ...(m.daycare ? [['Day care', `Keep the same center${m.visits ? `, ${m.visits}` : ''}. Which center?`, 'Ambiguous'] as Row] : []),
    ['ZIP code', 'Decides which plans are available', 'Missing'],
    ['Medicare and Medicaid', 'Decides which plans you may join', 'Missing'],
    ['Medications', 'Decides which plans cover them', 'Missing'],
  ];
  const look = { Stated: [Check, 'text-accent'], Ambiguous: [CircleHelp, 'text-warn'], Missing: [CircleDashed, 'text-muted'] } as const;
  return <>
    <p>Here is what I understood, and what I still need to know.</p>
    <dl className="mt-3 divide-y divide-line border-y border-line">{rows.map(([k, v, s]) => {
      const [Icon, tone] = look[s];
      return (
        <div key={k} className="grid grid-cols-[1fr_auto] gap-x-4 py-2.5 sm:grid-cols-[11rem_1fr_auto]">
          <dt className="font-semibold">{k}</dt>
          <dd className="order-3 col-span-2 text-muted sm:order-none sm:col-span-1">{v}</dd>
          <dd className={`flex items-center gap-1.5 text-sm ${tone}`}><Icon className="h-4 w-4" />{s}</dd>
        </div>
      );
    })}</dl>
  </>;
};
