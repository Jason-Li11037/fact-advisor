import React from 'react';
import { CheckCircle2, CircleHelp, XCircle } from 'lucide-react';
import type { Criterion, Profile } from '../types.ts';
import { PLANS } from '../data/plans.ts';
import { annualCost, score } from '../lib/decision.ts';
import { screen, type Status } from '../lib/eligibility.ts';
import { LABEL, usd } from '../lib/labels.ts';
import { Section } from './Section.tsx';

const STATUS: Record<Status, [string, string]> = {
  likely: ['Possibly eligible', 'bg-emerald-100 text-emerald-900'],
  review: ['Needs review', 'bg-amber-100 text-amber-900'],
  unlikely: ['Unlikely', 'bg-slate-100 text-slate-700'],
};

const NEEDS: Record<Criterion, [string, string]> = {
  cost: ['Premium, copays, your yearly visits', 'Plan benefit documents and you'],
  doctor: ['Whether your doctor is in each network', 'Provider directory'],
  daycare: ['Whether each plan covers your daycare', 'Plan and program documents'],
  protection: ['The most you could pay in a year', 'Plan benefit documents'],
};

const Mark: React.FC<{ value: number | null }> = ({ value }) =>
  value === null ? <span className="inline-flex items-center gap-1 align-middle text-amber-800"><CircleHelp className="w-4 h-4" />Unverified</span>
    : value ? <span className="inline-flex items-center gap-1 align-middle"><CheckCircle2 className="w-4 h-4 text-emerald-600" />Yes</span>
      : <span className="inline-flex items-center gap-1 align-middle"><XCircle className="w-4 h-4 text-red-600" />No</span>;

const th = 'py-2 pr-4 font-medium text-slate-600';
const td = 'py-2.5 pr-4 whitespace-nowrap';

export const Evidence: React.FC<{ profile: Profile; active: Criterion[] }> = ({ profile, active }) => (
  <>
    <Section step={2} title="What we need to check" intro="Chosen from your question. Topics you did not mention are skipped.">
      <div className="overflow-x-auto"><table className="w-full text-left">
        <thead><tr className="border-b border-slate-200"><th className={th}>What matters</th><th className={th}>Information needed</th><th className={th}>Source to use</th></tr></thead>
        <tbody>{active.map(c => (
          <tr key={c} className="border-b border-slate-100"><td className="py-2.5 pr-4 font-medium">{LABEL[c]}</td><td className="py-2.5 pr-4">{NEEDS[c][0]}</td><td className="py-2.5">{NEEDS[c][1]}</td></tr>
        ))}</tbody>
      </table></div>
      <h3 className="font-bold mt-6 mb-2">Programs you may qualify for in New York</h3>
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
    </Section>
    <Section step={3} title="How the plans compare" intro="These are made-up sample plans, used to show how the comparison works.">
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
      <p className="text-sm text-slate-600 mt-3">Cost a year = premiums + copays for your visits + estimated prescriptions. “Unverified” means we could not confirm it. It does not mean no.</p>
    </Section>
  </>
);
