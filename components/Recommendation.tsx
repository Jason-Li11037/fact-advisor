import React from 'react';
import { PLANS } from '../data/plans.ts';
import type { Basis } from '../lib/chat.ts';
import { activeCriteria, decide, normalize } from '../lib/decision.ts';
import { explainBest, listCriteria } from '../lib/explain.ts';
import { LABEL, PLAN_COLOR, pct, usd } from '../lib/labels.ts';

export const Recommendation: React.FC<{ basis: Basis }> = ({ basis: { profile, weights, required } }) => {
  const decision = decide(PLANS, profile, weights, required);
  const { ranked, excluded, pending } = decision;
  const active = activeCriteria(profile);
  const share = normalize(weights, active);
  return <>
    {ranked.length > 0 ? <>
      <p>Your best match is <b>{ranked[0].plan.name}</b>. {explainBest(decision, profile)}</p>
      <ol className="mt-4 space-y-2.5">{ranked.map(r => (
        <li key={r.plan.id} className="grid grid-cols-[3.5rem_1fr_2rem_6rem] items-center gap-2 sm:gap-3">
          <span className="font-medium">{r.plan.name}</span>
          <span className="h-4 bg-slate-100 rounded"><span className="block h-4 rounded-r" style={{ width: pct(r.utility), background: PLAN_COLOR[r.plan.id] }} /></span>
          <span className="tabular-nums font-medium text-right">{Math.round(r.utility * 100)}</span>
          <span className="tabular-nums text-slate-600 text-right">{usd(r.cost)}/year</span>
        </li>
      ))}</ol>
      <p className="text-sm text-slate-600 mt-3">Match score out of 100, not a probability. Weights: {active.map(c => `${LABEL[c].toLowerCase()} ${pct(share[c])}`).join(', ')}.</p>
    </> : <p>{pending.length
      ? 'I cannot recommend a plan yet, because key facts are unverified for the plans that remain.'
      : 'No plan meets everything you must keep. Try relaxing one requirement.'}</p>}
    {(excluded.length > 0 || pending.length > 0) && <ul className="mt-3 space-y-1">
      {excluded.map(x => <li key={x.plan.id}><b>{x.plan.name}</b> is ruled out: it does not let you {listCriteria(x.failed)}.</li>)}
      {pending.map(x => <li key={x.plan.id}><b>{x.plan.name}</b> is not ranked: I could not verify whether you can {listCriteria(x.unknown)}.</li>)}
    </ul>}
  </>;
};
