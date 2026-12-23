import type { Criterion, Plan, Profile } from '../types.ts';
import { annualCost, type Decision } from './decision.ts';
import { LABEL, usd } from './labels.ts';

export const listCriteria = (cs: Criterion[]) => cs.map(c => LABEL[c].toLowerCase().replace('my', 'your')).join(' and ');

/** Why the top plan fits, in plain words. */
export function explainBest(d: Decision, profile: Profile): string {
  const [top] = d.ranked;
  const cheapest = d.ranked.reduce((a, b) => (b.cost < a.cost ? b : a));
  const keeps = [top.scores.doctor === 1 && `keep ${profile.doctor}`, profile.daycare && top.scores.daycare === 1 && 'keep your daycare'].filter(Boolean);
  const first = keeps.length ? `You can ${keeps.join(' and ')}. ` : '';
  if (cheapest.plan.id === top.plan.id) return `${first}It is ${first ? 'also ' : ''}the cheapest ranked plan, at ${usd(top.cost)} a year.`;
  const extra = top.cost - cheapest.cost;
  return `${first}It costs ${usd(top.cost)} a year, ${usd(extra)} more than ${cheapest.plan.name}, the cheapest ranked plan. That is about ${usd(extra / 12)} a month.`;
}

/** Why one named plan is, or is not, the best match. */
export function explainPlan(plan: Plan, d: Decision, profile: Profile): string {
  const out = d.excluded.find(x => x.plan.id === plan.id);
  if (out) return `${plan.name} is ruled out because it does not let you ${listCriteria(out.failed)}.`;
  const unknown = d.pending.find(x => x.plan.id === plan.id);
  if (unknown) return `I could not verify whether ${plan.name} lets you ${listCriteria(unknown.unknown)}, so I have not ranked it. That does not mean the answer is no. Please ask the plan directly.`;
  const top = d.ranked[0];
  if (top.plan.id === plan.id) return `${plan.name} is your best match. ${explainBest(d, profile)}`;

  const r = d.ranked.find(x => x.plan.id === plan.id)!;
  const pros: string[] = [], cons: string[] = [];
  const costGap = annualCost(plan, profile) - top.cost;
  if (costGap) (costGap < 0 ? pros : cons).push(`costs ${usd(Math.abs(costGap))} ${costGap < 0 ? 'less' : 'more'} a year`);
  if (r.scores.doctor !== top.scores.doctor) (r.scores.doctor ? pros : cons).push(`${r.scores.doctor ? 'includes' : 'does not include'} ${profile.doctor}`);
  if (profile.daycare && r.scores.daycare !== top.scores.daycare) (r.scores.daycare ? pros : cons).push(`${r.scores.daycare ? 'covers' : 'does not cover'} your daycare`);
  const capGap = plan.outOfPocketMax - top.plan.outOfPocketMax;
  if (capGap) (capGap < 0 ? pros : cons).push(`could leave you paying up to ${usd(plan.outOfPocketMax)} in a bad year, against ${usd(top.plan.outOfPocketMax)}`);
  const sides = [pros.length && `In its favor, it ${pros.join(' and ')}.`, cons.length && `Against it, it ${cons.join(' and ')}.`].filter(Boolean).join(' ');
  return `With your priorities, ${plan.name} scores ${Math.round(r.utility * 100)} and ${top.plan.name} scores ${Math.round(top.utility * 100)}. ${sides}`;
}
