import type { Criterion, Scored, Status } from '../types.ts';

export const LABEL: Record<Criterion, string> = {
  doctor: 'Doctor', daycare: 'Day care', medications: 'Medications', allowance: 'Allowance', transportation: 'Transportation',
};
export const MEANING: Record<Criterion, string> = {
  doctor: 'Keep your doctor', daycare: 'Keep your day care center', medications: 'Cover your medications',
  allowance: 'A higher monthly allowance', transportation: 'Rides to your appointments',
};
export const STATUS: Record<Status, string> = {
  published: 'Published', reported: 'Reported, not yet confirmed', illustrative: 'Illustrative', unverified: 'Unverified',
};
export const pct = (x: number) => `${Math.round(x * 100)}%`;
const points = (x: number) => (x * 100).toFixed(1);
export const scoreText = (r: Scored) => (r.high - r.low < 1e-9 ? points(r.low) : `${points(r.low)}–${points(r.high)}`);
export const list = (xs: string[]) => (xs.length < 2 ? xs.join('') : `${xs.slice(0, -1).join(', ')} and ${xs[xs.length - 1]}`);
