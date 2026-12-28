export type Criterion = 'doctor' | 'daycare' | 'medications' | 'allowance' | 'transportation';
export type Ratings = Record<Criterion, number>;

/** Where a value stands. An unverified value is never read as "no". */
export type Status = 'published' | 'reported' | 'illustrative' | 'unverified';

export interface Plan {
  name: string;
  short: string;
  planId: string; // CMS contract and plan number
}

/** One cell of the decision matrix, with the evidence behind it. */
export interface Entry {
  value: number | null; // x_jk; null = unverified
  shown: string;
  source: string;
  status: Status;
}

export interface Profile {
  zip: string;
  county: string;
  doctor?: string;
  center?: string;
  medications: string[];
}

export interface Row { plan: Plan; entries: Record<Criterion, Entry> }

/** low and high differ only when an entry is unverified. */
export interface Scored extends Row { low: number; high: number }
