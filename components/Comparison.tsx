import React, { useState } from 'react';
import { Check, CircleHelp, X } from 'lucide-react';
import type { Criterion, Entry, Ratings } from '../types.ts';
import { decideFor, type Basis } from '../lib/chat.ts';
import { contributions } from '../lib/decision.ts';
import { LABEL, STATUS, list, pct, scoreText } from '../lib/labels.ts';
import { Sliders } from './RatingSliders.tsx';

interface Props { basis: Basis; latest: boolean; busy: boolean; onApply: (r: Ratings) => void; onLatest: () => void; onClose: () => void }

const YES_NO: Criterion[] = ['doctor', 'daycare', 'transportation'];
const Cell: React.FC<{ c: Criterion; e: Entry }> = ({ c, e }) => {
  if (e.value === null) return <><CircleHelp className="mx-auto h-5 w-5 text-warn" aria-hidden="true" /><span className="sr-only">Unverified</span></>;
  if (!YES_NO.includes(c)) return <>{e.shown}</>;
  return e.value ? <><Check className="mx-auto h-5 w-5 text-accent" aria-hidden="true" /><span className="sr-only">Yes</span></> : <><X className="mx-auto h-5 w-5 text-muted" aria-hidden="true" /><span className="sr-only">No</span></>;
};
const range = (low: number, high: number) => (high - low < 1e-9 ? low.toFixed(1) : `${low.toFixed(1)}–${high.toFixed(1)}`);

/** The decision matrix, how each score is built, and the ratings behind it. */
export const Comparison: React.FC<Props> = ({ basis, latest, busy, onApply, onLatest, onClose }) => {
  const [draft, setDraft] = useState(basis.ratings);
  const [chosen, setChosen] = useState<string>();
  const shown = { ...basis, ratings: draft }, d = decideFor(shown), p = basis.profile;
  const changed = d.criteria.some(c => draft[c] !== basis.ratings[c]);
  const all = [...d.ranked.map(row => ({ row, score: scoreText(row), failed: [] as Criterion[] })), ...d.excluded.map(x => ({ row: x.row, score: 'Removed', failed: x.failed }))];
  const open = all.find(x => x.row.plan.planId === chosen) ?? all[0];
  const parts = contributions(open.row, d, p), most = Math.max(...parts.map(x => x.most));
  const title = 'mb-3 text-lg font-semibold';

  return (
    <section aria-label="Plan comparison" className="flex h-full flex-col">
      <header className="flex h-16 flex-shrink-0 items-center justify-between border-b border-line pl-5 pr-3">
        <div><h2 className="font-semibold leading-tight">Plan comparison</h2><p className="text-sm text-muted">{p.county}, New Jersey, 2027</p></div>
        <button className="icon-button" onClick={onClose} aria-label="Close comparison"><X className="h-5 w-5" /></button>
      </header>
      <div className="scroll min-h-0 flex-1 space-y-9 overflow-y-auto px-5 py-5">
        {!latest && <p className="rounded-lg bg-sunken px-4 py-3">This is an earlier comparison. <button className="font-semibold text-accent underline underline-offset-2" onClick={onLatest}>Show the latest</button></p>}
        <div>
          <div className="scroll overflow-x-auto"><table className="w-full min-w-[30rem] text-left tabular-nums">
            <caption className="sr-only">Plans compared on what matters to you, best first</caption>
            <thead><tr className="align-bottom text-sm text-muted">
              <th className="pb-2 font-normal">Plan</th>
              {d.criteria.map(c => <th key={c} className="px-1 pb-2 text-center font-normal">{c === 'transportation' ? 'Transport' : c === 'medications' ? 'Meds' : LABEL[c]}<span className="block">{pct(d.weights[c])}</span></th>)}
              <th className="sticky right-0 bg-canvas pb-2 pl-3 pr-2 text-right font-normal">Score</th>
            </tr></thead>
            <tbody>{all.map(({ row, score, failed }) => {
              const best = row.plan.planId === d.best?.plan.planId, selected = row === open.row;
              return (
                <tr key={row.plan.planId} onClick={() => setChosen(row.plan.planId)} className={`cursor-pointer border-t border-line ${selected ? 'bg-soft' : 'bg-canvas hover:bg-sunken'} ${failed.length ? 'text-muted' : ''}`}>
                  <th scope="row" className="p-0 font-normal"><button aria-pressed={selected} title={row.plan.name} className="w-full rounded px-2 py-2.5 text-left">
                    <span className={best ? 'font-bold' : 'font-semibold'}>{row.plan.short}</span><span className="block text-sm text-muted">{best ? 'Best match' : row.plan.planId}</span>
                  </button></th>
                  {d.criteria.map(c => <td key={c} className={`px-1 text-center ${failed.includes(c) ? 'bg-sunken' : ''}`}><Cell c={c} e={row.entries[c]} /></td>)}
                  <td className={`sticky right-0 whitespace-nowrap bg-inherit pl-3 pr-2 text-right ${best ? 'text-lg font-bold' : failed.length ? '' : 'font-semibold'}`}>{score}</td>
                </tr>
              );
            })}</tbody>
          </table></div>
          <p className="mt-3 text-sm text-muted">Scores are out of 100. Select a plan to see how its score is built.{d.excluded.length > 0 && ` Removed plans fail something you will not give up: ${list([...new Set(d.excluded.flatMap(x => x.failed))].map(c => LABEL[c].toLowerCase()))}.`}</p>
        </div>

        <div>
          <h3 className={title}>{open.failed.length ? `Why ${open.row.plan.short} was removed` : `How ${open.row.plan.short} scores ${open.score}`}</h3>
          <p className="-mt-2 mb-3 text-sm text-muted">{open.row.plan.name}, {open.row.plan.planId}</p>
          {open.failed.length
            ? <p>It does not include {list(open.failed.map(c => ({ doctor: 'your doctor', daycare: 'your day care center', medications: 'your medications', allowance: 'an allowance', transportation: 'the rides you need' })[c]))}, and you said you will not give that up.</p>
            : <ul className="space-y-3">{parts.map(x => (
                <li key={x.criterion}>
                  <div className="flex justify-between gap-4"><span>{LABEL[x.criterion]} <span className="text-muted">{YES_NO.includes(x.criterion) ? ({ 1: 'yes', 0: 'no' } as Record<string, string>)[String(open.row.entries[x.criterion].value)] ?? 'unverified' : open.row.entries[x.criterion].shown}</span></span>
                    <span className="tabular-nums"><span className="font-semibold">{range(x.low, x.high)}</span> <span className="text-muted">of {x.most.toFixed(1)}</span></span></div>
                  <div className="mt-1.5 flex h-2 overflow-hidden rounded-full bg-hover" style={{ width: `${most ? Math.max(2, (x.most / most) * 100) : 0}%` }} aria-hidden="true">
                    <i className="bg-accent" style={{ width: `${x.most ? (x.low / x.most) * 100 : 0}%` }} /><i className="bg-accent opacity-30" style={{ width: `${x.most ? ((x.high - x.low) / x.most) * 100 : 0}%` }} />
                  </div>
                </li>
              ))}</ul>}
        </div>

        <div>
          <h3 className={title}>What matters to you</h3>
          <Sliders basis={basis} ratings={draft} disabled={!latest || busy} onChange={setDraft} />
        </div>

        <div>
          <h3 className={title}>Where each value comes from</h3>
          <dl className="divide-y divide-line border-y border-line">{d.criteria.map(c => {
            const e = open.row.entries[c];
            return <div key={c} className="grid grid-cols-[7.5rem_1fr] gap-x-3 py-2.5"><dt className="font-semibold">{LABEL[c]}</dt><dd>{e.source}<span className={`block text-sm ${e.status === 'unverified' ? 'text-warn' : 'text-muted'}`}>{STATUS[e.status]}</span></dd></div>;
          })}</dl>
          <p className="mt-2 text-sm text-muted">Illustrative values do not describe what these plans actually cover.</p>
        </div>
      </div>
      {changed && <div className="arrive flex flex-shrink-0 flex-wrap items-center justify-between gap-2 border-t border-line bg-raised px-5 py-3">
        <span>Scores use your new ratings.</span>
        <span><button className="button-plain" onClick={() => setDraft(basis.ratings)}>Undo</button><button className="button-main ml-1" disabled={busy} onClick={() => onApply(draft)}>Keep these ratings</button></span>
      </div>}
    </section>
  );
};
