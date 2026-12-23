import React from 'react';
import { CheckCircle2, CircleHelp, XCircle } from 'lucide-react';
import type { Profile } from '../types.ts';
import { PLANS } from '../data/plans.ts';
import { activeCriteria, annualCost, score } from '../lib/decision.ts';
import { screen, type Status } from '../lib/eligibility.ts';
import { usd } from '../lib/labels.ts';

const STATUS: Record<Status, [string, string]> = {
  likely: ['Possibly eligible', 'bg-emerald-100 text-emerald-900'],
  review: ['Needs review', 'bg-amber-100 text-amber-900'],
  unlikely: ['Unlikely', 'bg-slate-100 text-slate-700'],
};

const Mark: React.FC<{ value: number | null }> = ({ value }) =>
  value === null ? <span className="inline-flex items-center gap-1 align-middle text-amber-800"><CircleHelp className="w-4 h-4" />Unverified</span>
    : value ? <span className="inline-flex items-center gap-1 align-middle"><CheckCircle2 className="w-4 h-4 text-emerald-600" />Yes</span>
      : <span className="inline-flex items-center gap-1 align-middle"><XCircle className="w-4 h-4 text-red-600" />No</span>;

const th = 'py-2 pr-4 font-medium text-slate-600';
const td = 'py-2.5 pr-4 whitespace-nowrap';

export const Eligibility: React.FC<{ profile: Profile }> = ({ profile }) => <>
      <p className="mb-2">These are the New York programs you may qualify for:</p>
      <ul>{screen(profile).map(p => (
        <li key={p.name} className="grid sm:grid-cols-[9rem_9.5rem_1fr] gap-x-4 gap-y-1 items-center py-2 border-b border-slate-100">
          <span className="font-medium">{p.name}</span>
          <span><span className={`text-sm px-2 py-0.5 rounded-full ${STATUS[p.status][1]}`}>{STATUS[p.status][0]}</span></span>
          <span className="text-slate-600">{p.reason}</span>
        </li>
      ))}</ul>
      <p className="text-sm text-slate-600 mt-3">
        Simplified screening using the 2026 federal poverty guidelines. Only an official application at{' '}
        <a className="text-primary underline" href="https://nystateofhealth.ny.gov/" target="_blank" rel="noreferrer">NY State of Health</a> can confirm eligibility.
      </p>
</>;

export const PlanTable: React.FC<{ profile: Profile }> = ({ profile }) => {
  const active = activeCriteria(profile);
  return <>
      <p className="mb-2">Here is how the plans compare on what you told me:</p>
      <div className="overflow-x-auto"><table className="w-full text-left">
        <thead><tr className="border-b border-slate-200">
          <th className={th}>Plan</th><th className={th}>Premium a month</th><th className={th}>Cost a year</th>
          {active.includes('doctor') && <th className={th}>{profile.doctor}</th>}
          {active.includes('daycare') && <th className={th}>Daycare</th>}
          <th className={th}>Most you could pay</th>
        </tr></thead>
        <tbody>{PLANS.map(plan => {
          const s = score(plan, profile);
          return (
            <tr key={plan.id} className="border-b border-slate-100 tabular-nums">
              <td className={`${td} font-medium`}>{plan.name}</td><td className={td}>{usd(plan.premium)}</td><td className={td}>{usd(annualCost(plan, profile))}</td>
              {active.includes('doctor') && <td className={td}><Mark value={s.doctor} /></td>}
              {active.includes('daycare') && <td className={td}><Mark value={s.daycare} /></td>}
              <td className={td}>{usd(plan.outOfPocketMax)}</td>
            </tr>
          );
        })}</tbody>
      </table></div>
      <p className="text-sm text-slate-600 mt-3">Cost a year = premiums + copays for your visits + estimated prescriptions. “Unverified” means I could not confirm it. It does not mean no.</p>
  </>;
};
