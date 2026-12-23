import type { Criterion, Weights } from '../types.ts';

export const LABEL: Record<Criterion, string> = {
  cost: 'Low yearly cost',
  doctor: 'Keep my doctor',
  daycare: 'Keep my daycare',
  protection: 'Protection from large bills',
};

export const PLAN_COLOR: Record<string, string> = { A: '#257de0', B: '#f47230', C: '#00b894', D: '#f2a600', E: '#ee7fac' };

export const PRESETS: { name: string; weights: Weights }[] = [
  { name: 'Consider everything equally', weights: { cost: 25, doctor: 25, daycare: 25, protection: 25 } },
  { name: 'Save money', weights: { cost: 80, doctor: 5, daycare: 10, protection: 5 } },
  { name: 'Keep my care', weights: { cost: 15, doctor: 40, daycare: 35, protection: 10 } },
  { name: 'Avoid big bills', weights: { cost: 10, doctor: 15, daycare: 5, protection: 70 } },
];

export const usd = (n: number) => `$${Math.round(n).toLocaleString('en-US')}`;
export const pct = (n: number) => `${Math.round(n * 100)}%`;
