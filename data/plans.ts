import type { Plan } from '../types.ts';

/** The five D-SNPs CMS lists for Morris County, NJ in the 2027 plan file (December 2026 release). */
export const PLANS: Plan[] = [
  { name: 'Wellpoint Full Dual Advantage', short: 'Wellpoint', planId: 'H3240-013' },
  { name: 'Horizon NJ TotalCare', short: 'Horizon', planId: 'H8298-001' },
  { name: 'Aetna Medicare FIDE', short: 'Aetna', planId: 'H6399-001' },
  { name: 'UHC Dual Complete NJ-Y001', short: 'UHC', planId: 'H3113-005' },
  { name: 'Wellcare Fidelis Dual Align', short: 'Wellcare', planId: 'H0913-013' },
];
export const PLAN_COUNTY = 'Morris County';
export const PLAN_SOURCE = {
  label: 'CMS plan file, December 2026',
  url: 'https://data.cms.gov/provider-summary-by-type-of-service/medicare-part-d-prescribers/monthly-prescription-drug-plan-formulary-and-pharmacy-network-information',
};
export const ELIGIBILITY_SOURCE = {
  label: 'New Jersey Department of Human Services',
  url: 'https://nj.gov/humanservices/dmahs/individuals-families/d-snp.shtml',
};

/** ZIP codes of Morris County towns. Plan data is loaded for this county only. */
export const MORRIS_ZIPS = ['07005', '07046', '07054', '07801', '07834', '07866', '07869', '07928', '07932', '07936', '07940', '07945', '07950', '07960', '07981'];

// Illustrative values: the doctor and the center are made up, so no insurer's network is described here.
export const DOCTOR = { name: 'Dr. Li', detail: 'primary care, Madison, NJ', plans: ['H3240-013', 'H8298-001', 'H0913-013'] };
export const CENTER = { name: 'Maple Lane Adult Day Center', detail: 'Madison, NJ', plans: ['H3240-013', 'H6399-001', 'H3113-005'] };
export const DRUGS = ['metformin', 'losartan', 'atorvastatin', 'amlodipine', 'sitagliptin'];
export const NOT_COVERED: Record<string, string[]> = { 'H0913-013': ['sitagliptin'] };
export const TRANSPORT_MEETS_NEED = ['H3240-013', 'H8298-001', 'H6399-001', 'H3113-005'];

/** Reported 2027 monthly amounts, still to be confirmed against plan documents. */
export const ALLOWANCE: Record<string, number> = { 'H3240-013': 275, 'H8298-001': 305, 'H6399-001': 260, 'H3113-005': 214, 'H0913-013': 252 };
