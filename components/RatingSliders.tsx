import React, { useState } from 'react';
import type { Ratings } from '../types.ts';
import type { Basis } from '../lib/chat.ts';
import { toWeights } from '../lib/decision.ts';
import { MEANING, pct } from '../lib/labels.ts';
import { criteriaFor } from '../lib/tools.ts';

export const RatingSliders: React.FC<{ basis: Basis; disabled: boolean; onApply: (r: Ratings) => void }> = ({ basis, disabled, onApply }) => {
  const [ratings, setRatings] = useState(basis.ratings);
  const active = criteriaFor(basis.profile);
  const weights = toWeights(ratings, active);
  return <>
    {active.map(c => (
      <label key={c} className="grid grid-cols-[1fr_auto] sm:grid-cols-[15rem_1fr_2rem_4.5rem] items-center gap-x-4 gap-y-1 py-2">
        <span>{MEANING[c]}</span>
        <input type="range" min={0} max={10} step={1} value={ratings[c]} disabled={disabled} onChange={e => setRatings({ ...ratings, [c]: Number(e.target.value) })} className="w-full accent-blue-600 order-3 sm:order-none col-span-2 sm:col-span-1" />
        <span className="tabular-nums font-medium text-right hidden sm:block">{ratings[c]}</span>
        <span className="tabular-nums text-slate-600 text-right"><span className="sm:hidden font-medium text-slate-900">{ratings[c]} · </span>{pct(weights[c])}</span>
      </label>
    ))}
    <p className="text-sm text-slate-600 mt-2">The percentage is the weight: each rating divided by the sum of all ratings.</p>
    <button disabled={disabled} onClick={() => onApply(ratings)} className="mt-3 px-4 py-2 rounded-lg font-medium bg-primary text-white hover:bg-blue-700 disabled:bg-slate-200 disabled:text-slate-500">Use these ratings</button>
  </>;
};
