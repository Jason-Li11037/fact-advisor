import { CENTER, DOCTOR, DOSES, MORRIS_ZIPS } from '../data/plans.ts';

const capital = (s: string) => s[0].toUpperCase() + s.slice(1);

export interface Match { label: string; detail: string; send: string }

/** Matches shown while the person types a ZIP code, a doctor or a day care center. */
export function lookUp(field: string, text: string): Match[] {
  const q = text.trim().toLowerCase();
  const has = (...parts: string[]) => parts.join(' ').toLowerCase().includes(q);
  if (field === 'zip') return q.length < 2 ? [] : Object.entries(MORRIS_ZIPS).filter(([zip, town]) => zip.startsWith(q) || town.toLowerCase().startsWith(q)).map(([zip, town]) => ({ label: zip, detail: `${town}, NJ`, send: zip }));
  if (field === 'doctor') return has(DOCTOR.name, DOCTOR.detail) ? [{ label: DOCTOR.name, detail: capital(DOCTOR.detail), send: `${DOCTOR.name}, in Madison` }] : [];
  if (field === 'center') return has(CENTER.name, CENTER.detail) ? [{ label: CENTER.name, detail: CENTER.detail, send: CENTER.name }] : [];
  return [];
}

export const MEDICATIONS = Object.entries(DOSES).map(([name, dose]) => `${capital(name)} ${dose}`);
