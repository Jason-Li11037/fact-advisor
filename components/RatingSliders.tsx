import React, { useState } from 'react';
import type { Ratings } from '../types.ts';
import type { Basis } from '../lib/chat.ts';
import { toWeights } from '../lib/decision.ts';
import { MEANING, pct } from '../lib/labels.ts';
import { criteriaFor } from '../lib/tools.ts';

export const Sliders: React.FC<{ basis: Basis; ratings: Ratings; disabled?: boolean; onChange: (r: Ratings) => void }> = ({ basis, ratings, disabled, onChange }) => {
  const active = criteriaFor(basis.profile), weights = toWeights(ratings, active);
  return <>
    <div className="divide-y divide-line border-y border-line">{active.map(c => (
      <label key={c} className="grid grid-cols-[1fr_auto] items-center gap-x-4 gap-y-1 py-2.5">
        <span>{MEANING[c]}</span>
        <span className="tabular-nums"><span className="font-semibold">{ratings[c]}</span><span className="inline-block w-14 text-right text-muted">{pct(weights[c])}</span></span>
        <input type="range" min={0} max={10} step={1} value={ratings[c]} disabled={disabled} onChange={e => onChange({ ...ratings, [c]: Number(e.target.value) })} className="col-span-2 h-6 w-full accent-[var(--accent)] disabled:opacity-50" />
      </label>
    ))}</div>
    <p className="mt-2 text-sm text-muted">The percentage is the weight: each rating divided by the sum of all ratings.</p>
  </>;
};

export const RatingSliders: React.FC<{ basis: Basis; disabled: boolean; onApply: (r: Ratings) => void; onSkip?: () => void }> = ({ basis, disabled, onApply, onSkip }) => {
  const [ratings, setRatings] = useState(basis.ratings);
  return <>
    <Sliders basis={basis} ratings={ratings} disabled={disabled} onChange={setRatings} />
    {!disabled && <div className="mt-4 flex flex-wrap gap-2">
      <button onClick={() => onApply(ratings)} className="button-main">Compare the plans</button>
      {onSkip && <button onClick={onSkip} className="button-plain">I have no preference</button>}
    </div>}
  </>;
};
