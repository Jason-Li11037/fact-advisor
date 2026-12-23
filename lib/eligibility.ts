import type { Profile } from '../types.ts';

export type Status = 'likely' | 'review' | 'unlikely';
export interface Program { name: string; status: Status; reason: string }

// 2026 federal poverty guidelines, 48 contiguous states.
export const povertyLine = (household: number) => 15960 + 5680 * (household - 1);

/** Simplified New York screening. It is not an eligibility determination. */
export function screen({ age, income, householdSize }: Profile): Program[] {
  const pct = Math.round((income / povertyLine(householdSize)) * 100);
  const level = `Income is about ${pct}% of the federal poverty level`;
  const senior = age >= 65;
  return [
    senior
      ? { name: 'Medicare', status: 'likely', reason: 'Age 65 or over' }
      : { name: 'Medicare', status: 'unlikely', reason: 'Under 65, unless a qualifying disability applies' },
    senior
      ? { name: 'Medicaid', status: 'review', reason: 'Different income and asset rules apply from age 65' }
      : pct <= 138
        ? { name: 'Medicaid', status: 'likely', reason: `${level}; the adult limit is 138%` }
        : { name: 'Medicaid', status: 'unlikely', reason: `${level}; the adult limit is 138%` },
    !senior && pct > 138 && pct <= 200
      ? { name: 'Essential Plan', status: 'likely', reason: `${level}; the range is 138–200%` }
      : { name: 'Essential Plan', status: 'unlikely', reason: senior ? 'For adults under 65' : `${level}; the range is 138–200%` },
    senior
      ? { name: 'Marketplace plan', status: 'review', reason: 'Usually not suitable once Medicare is available' }
      : pct > 200
        ? { name: 'Marketplace plan', status: 'likely', reason: `${level}, above the Essential Plan limit` }
        : { name: 'Marketplace plan', status: 'review', reason: 'Can be bought, but usually without subsidies if a public program applies' },
  ];
}
