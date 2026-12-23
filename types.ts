export type Criterion = 'cost' | 'doctor' | 'daycare' | 'protection';
export type Weights = Record<Criterion, number>;

/** What could be read from the question. Undefined means the user did not say. */
export interface Extracted {
  inDomain: boolean;
  age?: number;
  location?: string;
  income?: number;
  householdSize?: number;
  doctor?: string;
  daycare: boolean;
  daycarePerWeek?: number;
  mustKeepDoctor: boolean;
  mustKeepDaycare: boolean;
}

export interface Profile {
  age: number;
  income: number;
  householdSize: number;
  doctor?: string;
  daycare: boolean;
  primaryVisits: number;
  specialistVisits: number;
}

export interface Plan {
  id: string;
  name: string;
  premium: number; // per month
  primaryCopay: number;
  specialistCopay: number;
  prescriptions: number; // estimated per year
  outOfPocketMax: number;
  networkDoctors: string[];
  /** null = could not be verified, which is not the same as "no". */
  daycareCovered: boolean | null;
}

export type Scores = Record<Criterion, number | null>;
export interface Ranked { plan: Plan; scores: Scores; cost: number; utility: number }
