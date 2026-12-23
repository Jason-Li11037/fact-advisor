import React from 'react';
import type { Extracted } from '../types.ts';
import { usd } from '../lib/labels.ts';

export const Understood: React.FC<{ found: Extracted }> = ({ found }) => {
  const facts: [string, string | undefined][] = [
    ['Age', found.age?.toString()],
    ['Location', found.location],
    ['Yearly income', found.income === undefined ? undefined : usd(found.income)],
    ['Household size', found.householdSize?.toString()],
    ['Doctor', found.doctor],
    ['Senior daycare', found.daycare ? (found.daycarePerWeek ? `${found.daycarePerWeek} times a week` : 'Yes') : undefined],
  ];
  const known = facts.filter(([, v]) => v);
  if (!known.length) return <p>You want to choose a health insurance plan. I need a few facts first.</p>;
  return <>
    <p className="mb-3">You want to choose a health insurance plan. Here is what I understood:</p>
    <dl className="grid sm:grid-cols-2 gap-x-8">{known.map(([k, v]) => (
      <div key={k} className="flex justify-between gap-4 py-1.5 border-b border-slate-100"><dt className="text-slate-600">{k}</dt><dd className="font-medium text-right">{v}</dd></div>
    ))}</dl>
  </>;
};
