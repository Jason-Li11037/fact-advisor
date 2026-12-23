import React, { useState } from 'react';
import type { Ranked } from '../types.ts';
import { PLANS } from '../data/plans.ts';
import type { Basis } from '../lib/chat.ts';
import { activeCriteria, bestByCostWeight, decide, normalize, preferenceShares, utilityAtCostWeight } from '../lib/decision.ts';
import { PLAN_COLOR, pct } from '../lib/labels.ts';

const W = 640, H = 300, L = 40, R = 70, T = 16, B = 44;
const x = (t: number) => L + t * (W - L - R);
const y = (u: number) => T + (1 - u) * (H - T - B);

export const Sensitivity: React.FC<{ basis: Basis }> = ({ basis: { profile, weights, required } }) => {
  const active = activeCriteria(profile);
  const { ranked } = decide(PLANS, profile, weights, required);
  const [hover, setHover] = useState<number | null>(null);
  const plans = [...ranked].sort((a, b) => a.plan.id.localeCompare(b.plan.id));
  const at = (r: Ranked, t: number) => utilityAtCostWeight(r, weights, active, t);
  const segments = bestByCostWeight(ranked, weights, active);
  const shares = preferenceShares(ranked, active);
  const now = normalize(weights, active).cost;

  // Spread end labels that would overlap.
  const labels = plans.map(r => ({ r, y: y(at(r, 1)) })).sort((a, b) => a.y - b.y);
  labels.forEach((l, i) => { if (i) l.y = Math.max(l.y, labels[i - 1].y + 16); });

  const name = (id: string) => `Plan ${id}`;
  const summary = segments.length === 1
    ? `${name(segments[0].planId)} stays the best match however much weight you give to cost.`
    : segments.map((s, i) =>
        i === 0 ? `${name(s.planId)} is best while cost is under ${pct(s.to)} of your decision`
          : i === segments.length - 1 ? `${name(s.planId)} above ${pct(s.from)}` : `${name(s.planId)} from ${pct(s.from)} to ${pct(s.to)}`).join(', ') + '.';

  return (
    <>
      <p className="mb-4">{summary}</p>
      <div className="flex flex-wrap gap-4 mb-2">{plans.map(r => (
        <span key={r.plan.id} className="flex items-center gap-2"><span className="w-4 h-1 rounded" style={{ background: PLAN_COLOR[r.plan.id] }} />{r.plan.name}</span>
      ))}</div>
      <div className="relative">
        <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label={`Match score by weight on cost. ${summary}`}
          onPointerMove={e => {
            const box = e.currentTarget.getBoundingClientRect();
            const t = ((e.clientX - box.left) / box.width * W - L) / (W - L - R);
            setHover(Math.round(Math.min(1, Math.max(0, t)) * 100) / 100);
          }} onPointerLeave={() => setHover(null)}>
          {[0, 0.25, 0.5, 0.75, 1].map(u => <g key={u}>
            <line x1={L} x2={W - R} y1={y(u)} y2={y(u)} stroke={u ? '#e7e7e7' : '#c2c2c2'} />
            <text x={L - 8} y={y(u) + 4} textAnchor="end" fontSize={12} fill="#666">{u * 100}</text>
            <text x={x(u)} y={H - B + 18} textAnchor="middle" fontSize={12} fill="#666">{pct(u)}</text>
          </g>)}
          <text x={(L + W - R) / 2} y={H - 6} textAnchor="middle" fontSize={13} fill="#666">Weight on low yearly cost</text>
          <line x1={x(now)} x2={x(now)} y1={T} y2={H - B} stroke="#191919" strokeDasharray="4 4" />
          <text x={x(now) + 6} y={H - B - 8} fontSize={12} fill="#191919">You: {pct(now)}</text>
          {plans.map(r => <line key={r.plan.id} x1={x(0)} y1={y(at(r, 0))} x2={x(1)} y2={y(at(r, 1))} stroke={PLAN_COLOR[r.plan.id]} strokeWidth={2} strokeLinecap="round" />)}
          {segments.slice(1).map(s => {
            const r = plans.find(p => p.plan.id === s.planId)!;
            return <circle key={s.from} cx={x(s.from)} cy={y(at(r, s.from))} r={5} fill="#191919" stroke="#fff" strokeWidth={2} />;
          })}
          {labels.map(l => <text key={l.r.plan.id} x={x(1) + 8} y={l.y + 4} fontSize={13} fill="#191919">{l.r.plan.name}</text>)}
          {hover !== null && <line x1={x(hover)} x2={x(hover)} y1={T} y2={H - B} stroke="#666" />}
        </svg>
        {hover !== null && <div className="absolute top-0 pointer-events-none bg-white border border-slate-200 shadow-md rounded-lg px-3 py-2 text-sm tabular-nums"
          style={hover > 0.5 ? { right: `${100 - (x(hover) - 10) / W * 100}%` } : { left: `${(x(hover) + 10) / W * 100}%` }}>
          <div className="font-medium">Cost weight {pct(hover)}</div>
          {[...plans].sort((a, b) => at(b, hover) - at(a, hover)).map(r => <div key={r.plan.id} className="flex items-center gap-2 whitespace-nowrap">
            <span className="w-2.5 h-2.5 rounded-full" style={{ background: PLAN_COLOR[r.plan.id] }} />{r.plan.name}: {Math.round(at(r, hover) * 100)}
          </div>)}
        </div>}
      </div>
      <p className="text-sm text-slate-600">Your other priorities keep their proportions. Black dots mark where the best match changes.</p>
      <details className="mt-3"><summary className="cursor-pointer text-primary">Show as a table</summary>
        <div className="overflow-x-auto"><table className="mt-2 text-left tabular-nums"><thead><tr><th className="pr-6 font-medium text-slate-600">Weight on cost</th>{plans.map(r => <th key={r.plan.id} className="pr-6 font-medium text-slate-600">{r.plan.name}</th>)}</tr></thead>
          <tbody>{[0, 0.2, 0.4, 0.6, 0.8, 1].map(t => <tr key={t}><td className="py-1">{pct(t)}</td>{plans.map(r => <td key={r.plan.id}>{(at(r, t) * 100).toFixed(1)}</td>)}</tr>)}</tbody></table></div>
      </details>
      <h3 className="font-bold mt-6 mb-1">Across every mix of priorities</h3>
      <p className="mb-2">{plans.map(r => `${r.plan.name} is best in ${pct(shares[r.plan.id])}`).join(', ')} of the combinations I tried.</p>
      <p className="text-sm text-slate-600">Every combination counts equally here. This shows how stable the advice is, not how likely a plan is to be right.</p>
    </>
  );
};
