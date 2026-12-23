import type { Criterion, Plan, Profile, Ranked, Scores, Weights } from '../types.ts';
import { DIRECTORY_DOCTORS } from '../data/plans.ts';

export const COST_REFERENCE = 2000;
export const OUT_OF_POCKET_REFERENCE = 5000;
export const ALL_CRITERIA: Criterion[] = ['cost', 'doctor', 'daycare', 'protection'];

const clamp = (x: number) => Math.min(1, Math.max(0, x));
const EPS = 1e-9;

/** Only criteria relevant to this question are used. */
export const activeCriteria = (p: Profile): Criterion[] =>
  ALL_CRITERIA.filter(c => (c === 'doctor' ? !!p.doctor : c === 'daycare' ? p.daycare : true));

export const annualCost = (plan: Plan, p: Profile) =>
  12 * plan.premium + p.primaryVisits * plan.primaryCopay + p.specialistVisits * plan.specialistCopay + plan.prescriptions;

export function score(plan: Plan, p: Profile): Scores {
  const inNetwork = p.doctor && DIRECTORY_DOCTORS.includes(p.doctor) ? plan.networkDoctors.includes(p.doctor) : null;
  const binary = (v: boolean | null) => (v === null ? null : v ? 1 : 0);
  return {
    cost: clamp(1 - annualCost(plan, p) / COST_REFERENCE),
    doctor: binary(inNetwork),
    daycare: binary(plan.daycareCovered),
    protection: clamp(1 - plan.outOfPocketMax / OUT_OF_POCKET_REFERENCE),
  };
}

/** Rescale the weights of the active criteria to sum to 1; all zero means equal. */
export function normalize(w: Weights, active: Criterion[]): Weights {
  const total = active.reduce((s, c) => s + w[c], 0);
  const out: Weights = { cost: 0, doctor: 0, daycare: 0, protection: 0 };
  for (const c of active) out[c] = total > 0 ? w[c] / total : 1 / active.length;
  return out;
}

const utility = (s: Scores, w: Weights, active: Criterion[]) =>
  active.reduce((sum, c) => sum + w[c] * (s[c] as number), 0);

export interface Decision {
  ranked: Ranked[];
  excluded: { plan: Plan; failed: Criterion[] }[];
  pending: { plan: Plan; unknown: Criterion[] }[];
}

/** Filter on requirements, set aside unverified plans, rank the rest by U = sum(w * s). */
export function decide(plans: Plan[], p: Profile, weights: Weights, required: Criterion[]): Decision {
  const active = activeCriteria(p);
  const w = normalize(weights, active);
  const result: Decision = { ranked: [], excluded: [], pending: [] };
  for (const plan of plans) {
    const scores = score(plan, p);
    const failed = required.filter(c => active.includes(c) && scores[c] === 0);
    const unknown = active.filter(c => scores[c] === null);
    if (failed.length) result.excluded.push({ plan, failed });
    else if (unknown.length) result.pending.push({ plan, unknown });
    else result.ranked.push({ plan, scores, cost: annualCost(plan, p), utility: utility(scores, w, active) });
  }
  result.ranked.sort((a, b) => b.utility - a.utility || a.cost - b.cost);
  return result;
}

/** Utility of a plan when cost gets weight t and the rest keep their proportions. */
export function utilityAtCostWeight(r: Ranked, weights: Weights, active: Criterion[], t: number) {
  const others = active.filter(c => c !== 'cost');
  const rest = normalize(weights, others);
  return t * (r.scores.cost as number) + (1 - t) * utility(r.scores, rest, others);
}

export interface Segment { from: number; to: number; planId: string }

/** Exact ranges of the cost weight over which each plan is the best choice. */
export function bestByCostWeight(ranked: Ranked[], weights: Weights, active: Criterion[]): Segment[] {
  if (!ranked.length) return [];
  const at = (r: Ranked, t: number) => utilityAtCostWeight(r, weights, active, t);
  const cuts = [0, 1];
  ranked.forEach((a, i) => ranked.slice(i + 1).forEach(b => {
    const d0 = at(a, 0) - at(b, 0);
    const d1 = at(a, 1) - at(b, 1);
    if (d0 * d1 < 0) cuts.push(d0 / (d0 - d1));
  }));
  cuts.sort((a, b) => a - b);
  const segments: Segment[] = [];
  for (let i = 1; i < cuts.length; i++) {
    if (cuts[i] - cuts[i - 1] < EPS) continue;
    const mid = (cuts[i] + cuts[i - 1]) / 2;
    const best = ranked.reduce((x, y) => (at(y, mid) > at(x, mid) + EPS ? y : x));
    const last = segments[segments.length - 1];
    if (last?.planId === best.plan.id) last.to = cuts[i];
    else segments.push({ from: cuts[i - 1], to: cuts[i], planId: best.plan.id });
  }
  return segments;
}

/** Share of an even grid over all possible weights in which each plan is best; ties are split. */
export function preferenceShares(ranked: Ranked[], active: Criterion[], steps = 20): Record<string, number> {
  const wins: Record<string, number> = Object.fromEntries(ranked.map(r => [r.plan.id, 0]));
  if (!ranked.length) return wins;
  let count = 0;
  const visit = (i: number, left: number, w: Weights) => {
    if (i === active.length - 1) {
      w[active[i]] = left / steps;
      const us = ranked.map(r => utility(r.scores, w, active));
      const top = Math.max(...us);
      const winners = ranked.filter((_, k) => us[k] > top - EPS);
      winners.forEach(r => { wins[r.plan.id] += 1 / winners.length; });
      count++;
      return;
    }
    for (let k = 0; k <= left; k++) { w[active[i]] = k / steps; visit(i + 1, left - k, w); }
  };
  visit(0, steps, { cost: 0, doctor: 0, daycare: 0, protection: 0 });
  for (const id in wins) wins[id] /= count;
  return wins;
}
