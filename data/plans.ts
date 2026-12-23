import type { Plan } from '../types.ts';

// Illustrative plans, not real insurance products.
export const PLANS: Plan[] = [
  { id: 'A', name: 'Plan A', premium: 50, primaryCopay: 10, specialistCopay: 20, prescriptions: 320, outOfPocketMax: 3000, networkDoctors: ['Dr. Chen'], daycareCovered: true },
  { id: 'B', name: 'Plan B', premium: 0, primaryCopay: 25, specialistCopay: 40, prescriptions: 180, outOfPocketMax: 5000, networkDoctors: [], daycareCovered: true },
  { id: 'C', name: 'Plan C', premium: 100, primaryCopay: 0, specialistCopay: 10, prescriptions: 220, outOfPocketMax: 1500, networkDoctors: ['Dr. Chen'], daycareCovered: false },
  { id: 'D', name: 'Plan D', premium: 40, primaryCopay: 15, specialistCopay: 20, prescriptions: 180, outOfPocketMax: 4000, networkDoctors: ['Dr. Chen'], daycareCovered: true },
  { id: 'E', name: 'Plan E', premium: 20, primaryCopay: 15, specialistCopay: 25, prescriptions: 200, outOfPocketMax: 3500, networkDoctors: ['Dr. Chen'], daycareCovered: null },
];

/** Doctors the sample directory has an entry for. Anyone else is "unverified". */
export const DIRECTORY_DOCTORS = ['Dr. Chen'];
