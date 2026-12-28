import React from 'react';
import type { Basis } from '../lib/chat.ts';
import { decideFor } from '../lib/chat.ts';
import { LABEL, STATUS, list, pct, scoreText } from '../lib/labels.ts';

export const Matrix: React.FC<{ basis: Basis }> = ({ basis }) => {
  const d = decideFor(basis), { criteria } = d;
  const rows = [...d.ranked, ...d.excluded.map(x => x.row)];
  return <>
    <h2 className="font-bold mb-2">Decision matrix</h2>
    <div className="overflow-x-auto"><table className="w-full min-w-[40rem] text-left tabular-nums">
      <thead><tr className="align-bottom">
        <th className="py-2 pl-2 pr-3 font-medium text-slate-600">Plan</th>
        {criteria.map(c => <th key={c} className="py-2 px-2 font-medium text-slate-600 text-center"><span className="whitespace-nowrap">{c === 'transportation' ? 'Transport' : LABEL[c]}</span><span className="block text-sm font-normal">{pct(d.weights[c])}</span></th>)}
        <th className="py-2 px-2 font-medium text-slate-600 text-right">Score</th>
      </tr></thead>
      <tbody>
        {d.ranked.map(r => (
          <tr key={r.plan.planId} className={`border-t border-slate-200 ${r === d.best ? 'bg-blue-50 font-semibold' : ''}`}>
            <th scope="row" className={`py-2 pr-3 pl-2 ${r === d.best ? 'font-semibold' : 'font-normal'}`}>{r.plan.name}<span className="block text-sm font-normal text-slate-600">{r.plan.planId}</span></th>
            {criteria.map(c => <td key={c} className={`px-2 text-center ${r.entries[c].value === null ? 'text-amber-800 text-sm' : ''}`}>{r.entries[c].shown}</td>)}
            <td className="pl-2 pr-2 text-right whitespace-nowrap">{scoreText(r)}</td>
          </tr>
        ))}
        {d.excluded.map(({ row, failed }) => (
          <tr key={row.plan.planId} className="border-t border-slate-200 text-slate-600">
            <th scope="row" className="py-2 pr-3 pl-2 font-normal">{row.plan.name}<span className="block text-sm">{row.plan.planId}</span></th>
            {criteria.map(c => <td key={c} className={`px-2 text-center ${failed.includes(c) ? 'text-red-700 font-semibold' : ''}`}>{row.entries[c].shown}</td>)}
            <td className="pl-2 pr-2 text-right">Removed</td>
          </tr>
        ))}
      </tbody>
    </table></div>
    <p className="text-sm text-slate-600 mt-2">1 means the plan covers it and 0 means it does not. Scores are out of 100.{d.excluded.length > 0 && ` Removed plans fail something you will not give up: ${list([...new Set(d.excluded.flatMap(x => x.failed))].map(c => LABEL[c].toLowerCase()))}.`}</p>
    <details className="mt-3"><summary className="cursor-pointer text-primary">Where each value comes from</summary>
      <ul className="mt-2">{criteria.map(c => {
        const e = rows[0].entries[c];
        return <li key={c} className="flex flex-wrap justify-between gap-x-4 py-1.5 border-t border-slate-100"><span><span className="font-medium">{LABEL[c]}</span>: {e.source}</span><span className="text-slate-600">{STATUS[e.status]}</span></li>;
      })}</ul>
      <p className="text-sm text-slate-600 mt-2">Illustrative values do not describe what these plans actually cover.</p>
    </details>
  </>;
};
