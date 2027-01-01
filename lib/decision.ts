import type { Criterion, Profile, Ratings, Row, Scored } from '../types.ts';
import { ALL_CRITERIA, buildMatrix, criteriaFor } from './tools.ts';

/** w_k = r_k / sum of ratings. No stated preference gives every criterion 1/K. */
export function toWeights(ratings: Ratings, criteria: Criterion[]): Ratings {
  const total = criteria.reduce((s, c) => s + ratings[c], 0);
  const w = Object.fromEntries(ALL_CRITERIA.map(c => [c, 0])) as Ratings;
  for (const c of criteria) w[c] = total > 0 ? ratings[c] / total : 1 / criteria.length;
  return w;
}

/** u_k: puts an entry on a 0 to 1 scale. An unverified entry could be anywhere on it. */
function utility(row: Row, c: Criterion, p: Profile, highestAllowance: number): [low: number, high: number] {
  const x = row.entries[c].value;
  if (x === null) return [0, 1];
  const u = c === 'medications' ? x / p.medications.length : c === 'allowance' ? x / highestAllowance : x;
  return [u, u];
}

export interface Decision {
  criteria: Criterion[];
  weights: Ratings;
  /** The highest allowance among all eligible plans; every allowance is divided by it. */
  highest: number;
  ranked: Scored[];
  excluded: { row: Row; failed: Criterion[] }[];
  /** Set only when no other plan could still overtake it. */
  best?: Scored;
}

/** Remove plans that fail a hard constraint, then rank the feasible set by the sum of w_k * u_k(x_jk). */
export function decide(p: Profile, ratings: Ratings, required: Criterion[]): Decision {
  const criteria = criteriaFor(p);
  const weights = toWeights(ratings, criteria);
  const matrix = buildMatrix(p);
  // The highest allowance is taken over all eligible plans, so a constraint does not rescale the scores.
  const highest = Math.max(...matrix.map(r => r.entries.allowance.value ?? 0));
  const ranked: Scored[] = [];
  const excluded: Decision['excluded'] = [];
  for (const row of matrix) {
    const failed = required.filter(c => criteria.includes(c) && row.entries[c].value === 0);
    if (failed.length) { excluded.push({ row, failed }); continue; }
    let low = 0, high = 0;
    for (const c of criteria) {
      const [a, b] = utility(row, c, p, highest);
      low += weights[c] * a;
      high += weights[c] * b;
    }
    ranked.push({ ...row, low, high });
  }
  ranked.sort((a, b) => b.high - a.high || b.low - a.low);
  const [first, ...rest] = ranked;
  const certain = first && rest.every(r => first.low > r.high);
  return { criteria, weights, highest, ranked, excluded, best: certain ? first : undefined };
}

/** The points each criterion adds to a plan's score, out of 100. */
export const contributions = (row: Row, d: Decision, p: Profile) => d.criteria.map(c => {
  const [low, high] = utility(row, c, p, d.highest).map(u => u * d.weights[c] * 100);
  return { criterion: c, low, high, most: d.weights[c] * 100 };
});
