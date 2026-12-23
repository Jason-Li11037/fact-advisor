import React, { useState } from 'react';
import type { Weights } from '../types.ts';
import type { Basis } from '../lib/chat.ts';
import { activeCriteria, normalize } from '../lib/decision.ts';
import { LABEL, pct } from '../lib/labels.ts';

export const WeightSliders: React.FC<{ basis: Basis; disabled: boolean; onApply: (w: Weights) => void }> = ({ basis, disabled, onApply }) => {
  const [weights, setWeights] = useState(basis.weights);
  const active = activeCriteria(basis.profile);
  const share = normalize(weights, active);
  return <>
    <div className="grid sm:grid-cols-2 gap-x-8 gap-y-4">{active.map(c => (
      <label key={c} className="block">
        <span className="flex justify-between"><span>{LABEL[c]}</span><span className="tabular-nums font-medium">{pct(share[c])}</span></span>
        <input type="range" min={0} max={100} value={weights[c]} disabled={disabled} onChange={e => setWeights({ ...weights, [c]: Number(e.target.value) })} className="w-full accent-blue-600" />
      </label>
    ))}</div>
    <button disabled={disabled} onClick={() => onApply(weights)} className="mt-4 px-4 py-2 rounded-lg font-medium bg-primary text-white hover:bg-blue-700 disabled:bg-slate-200 disabled:text-slate-500">Use these</button>
  </>;
};
