import React from 'react';
import type { Criterion, Profile, Weights } from '../types.ts';
import { normalize, type Decision } from '../lib/decision.ts';
import { LABEL, PLAN_COLOR, PRESETS, pct, usd } from '../lib/labels.ts';
import { Section } from './Section.tsx';

interface Props {
  decision: Decision; profile: Profile; active: Criterion[]; weights: Weights; setWeights: (w: Weights) => void;
  required: Criterion[]; setRequired: (r: Criterion[]) => void;
}

const list = (cs: Criterion[]) => cs.map(c => LABEL[c].toLowerCase().replace('my', 'your')).join(' and ');

function explain(d: Decision, profile: Profile) {
  const [top] = d.ranked;
  const cheapest = d.ranked.reduce((a, b) => (b.cost < a.cost ? b : a));
  const keeps = [top.scores.doctor === 1 && `keep ${profile.doctor}`, profile.daycare && top.scores.daycare === 1 && 'keep your daycare'].filter(Boolean);
  const first = keeps.length ? `You can ${keeps.join(' and ')}. ` : '';
  if (cheapest.plan.id === top.plan.id) return `${first}It is also the cheapest ranked plan, at ${usd(top.cost)} a year.`;
  const extra = top.cost - cheapest.cost;
  return `${first}It costs ${usd(top.cost)} a year, ${usd(extra)} more than ${cheapest.plan.name}, the cheapest ranked plan. That is about ${usd(extra / 12)} a month.`;
}

export const Recommendation: React.FC<Props> = ({ decision, profile, active, weights, setWeights, required, setRequired }) => {
  const { ranked, excluded, pending } = decision;
  const share = normalize(weights, active);
  const yesNo = active.filter(c => c === 'doctor' || c === 'daycare');
  return (
    <Section step={4} title="Your best match" intro="Tell us what matters most. The result updates as you change it.">
      <div className="flex flex-wrap gap-2 mb-5">{PRESETS.map(p => {
        const on = active.every(c => p.weights[c] === weights[c]);
        return <button key={p.name} aria-pressed={on} onClick={() => setWeights(p.weights)}
          className={`px-4 py-2 rounded-full border ${on ? 'bg-primary text-white border-primary' : 'border-slate-300 hover:border-primary'}`}>{p.name}</button>;
      })}</div>
      <div className="grid sm:grid-cols-2 gap-x-8 gap-y-4">{active.map(c => (
        <label key={c} className="block">
          <span className="flex justify-between"><span>{LABEL[c]}</span><span className="tabular-nums font-medium">{pct(share[c])}</span></span>
          <input type="range" min={0} max={100} value={weights[c]} onChange={e => setWeights({ ...weights, [c]: Number(e.target.value) })} className="w-full accent-blue-600" />
        </label>
      ))}</div>
      {yesNo.length > 0 && <fieldset className="mt-4 flex flex-wrap gap-x-6 gap-y-2">
        <legend className="font-medium mb-1">I will not give up</legend>
        {yesNo.map(c => (
          <label key={c} className="flex items-center gap-2">
            <input type="checkbox" className="w-5 h-5 accent-blue-600" checked={required.includes(c)}
              onChange={e => setRequired(e.target.checked ? [...required, c] : required.filter(x => x !== c))} />
            {c === 'doctor' ? profile.doctor : 'My daycare'}
          </label>
        ))}
      </fieldset>}

      {ranked.length > 0 ? <>
        <div className="mt-6 bg-blue-50 border border-blue-200 rounded-xl p-5" aria-live="polite">
          <p className="text-2xl font-bold">{ranked[0].plan.name}</p>
          <p className="mt-1">{explain(decision, profile)}</p>
        </div>
        <ol className="mt-5 space-y-3">{ranked.map(r => (
          <li key={r.plan.id} className="grid grid-cols-[4rem_1fr_3rem_6.5rem] items-center gap-3">
            <span className="font-medium">{r.plan.name}</span>
            <span className="h-4 bg-slate-100 rounded"><span className="block h-4 rounded-r" style={{ width: pct(r.utility), background: PLAN_COLOR[r.plan.id] }} /></span>
            <span className="tabular-nums font-medium text-right">{Math.round(r.utility * 100)}</span>
            <span className="tabular-nums text-slate-600 text-right">{usd(r.cost)}/year</span>
          </li>
        ))}</ol>
        <p className="text-sm text-slate-600 mt-3">Match score out of 100, based on your priorities. It is not a probability.</p>
      </> : <p className="mt-6 bg-amber-50 border border-amber-200 rounded-xl p-5">
        {pending.length ? 'We cannot recommend a plan yet, because key facts are unverified for the plans that remain.' : 'No plan meets everything you will not give up. Try relaxing one requirement.'}
      </p>}
      {(excluded.length > 0 || pending.length > 0) && <ul className="mt-4 text-slate-700 space-y-1">
        {excluded.map(x => <li key={x.plan.id}><b>{x.plan.name}</b> is ruled out: it does not let you {list(x.failed)}.</li>)}
        {pending.map(x => <li key={x.plan.id}><b>{x.plan.name}</b> is not ranked: we could not verify whether you can {list(x.unknown)}.</li>)}
      </ul>}
    </Section>
  );
};
