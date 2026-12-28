import type { Criterion, Entry, Plan, Profile, Row } from '../types.ts';
import { ALLOWANCE, CENTER, DOCTOR, DRUGS, MORRIS_ZIPS, NOT_COVERED, PLANS, PLAN_COUNTY, TRANSPORT_MEETS_NEED } from '../data/plans.ts';

/**
 * Lookups that fill the matrix. Each takes identifiers and returns a value with its source and status,
 * which is the shape a Model Context Protocol tool would return. Today they read local data.
 */
export const findCounty = (zip: string) => (MORRIS_ZIPS.includes(zip) ? PLAN_COUNTY : undefined);
export const findPlans = (county: string): Plan[] => (county === PLAN_COUNTY ? PLANS : []);
export const findDoctor = (text: string) => (/\bli\b/i.test(text) ? DOCTOR : undefined);
export const findCenter = (text: string) => (/maple\s+lane/i.test(text) ? CENTER : undefined);
export const findDrugs = (text: string) => DRUGS.filter(d => text.toLowerCase().includes(d));

const network = (plan: Plan, record: typeof DOCTOR | undefined): Entry => {
  const source = 'Insurer’s provider directory';
  if (!record) return { value: null, shown: 'Unverified', source, status: 'unverified' };
  const inNetwork = record.plans.includes(plan.planId);
  return { value: inNetwork ? 1 : 0, shown: inNetwork ? '1' : '0', source, status: 'illustrative' };
};

export const checkDoctor = (plan: Plan, doctor: string) => network(plan, doctor === DOCTOR.name ? DOCTOR : undefined);
export const checkCenter = (plan: Plan, center: string) => network(plan, center === CENTER.name ? CENTER : undefined);

export function checkMedications(plan: Plan, medications: string[]): Entry {
  const covered = medications.filter(m => !(NOT_COVERED[plan.planId] ?? []).includes(m)).length;
  return { value: covered, shown: `${covered}/${medications.length}`, source: 'Federal monthly formulary file', status: 'illustrative' };
}
export const readAllowance = (plan: Plan): Entry =>
  ({ value: ALLOWANCE[plan.planId], shown: `$${ALLOWANCE[plan.planId]}`, source: 'Plan’s Summary of Benefits', status: 'reported' });
export function readTransportation(plan: Plan): Entry {
  const meets = TRANSPORT_MEETS_NEED.includes(plan.planId);
  return { value: meets ? 1 : 0, shown: meets ? '1' : '0', source: 'Plan’s Evidence of Coverage', status: 'illustrative' };
}

export const ALL_CRITERIA: Criterion[] = ['doctor', 'daycare', 'medications', 'allowance', 'transportation'];

/** Columns: only what applies to this person. */
export const criteriaFor = (p: Profile) =>
  ALL_CRITERIA.filter(c => (c === 'doctor' ? !!p.doctor : c === 'daycare' ? !!p.center : c === 'medications' ? p.medications.length > 0 : true));

export const buildMatrix = (p: Profile): Row[] => findPlans(p.county).map(plan => ({
  plan,
  entries: {
    doctor: checkDoctor(plan, p.doctor ?? ''),
    daycare: checkCenter(plan, p.center ?? ''),
    medications: checkMedications(plan, p.medications),
    allowance: readAllowance(plan),
    transportation: readTransportation(plan),
  },
}));
