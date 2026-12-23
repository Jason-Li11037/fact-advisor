import type { Criterion, Extracted, Profile, Weights } from '../types.ts';
import { PLANS } from '../data/plans.ts';
import { activeCriteria, decide } from './decision.ts';
import { explainPlan } from './explain.ts';
import { extract } from './extract.ts';
import { PRESETS } from './labels.ts';

/** Everything one answer was based on, so earlier answers stay as they were given. */
export interface Basis { profile: Profile; weights: Weights; required: Criterion[] }

export type Reply =
  | { kind: 'text'; text: string }
  | { kind: 'understood'; found: Extracted }
  | { kind: 'eligibility'; profile: Profile }
  | { kind: 'plans'; profile: Profile }
  | { kind: 'recommendation'; basis: Basis }
  | { kind: 'sensitivity'; basis: Basis }
  | { kind: 'weights'; basis: Basis };

type Field = 'age' | 'income' | 'householdSize' | 'primaryVisits' | 'specialistVisits';

export interface ChatState {
  stage: 'question' | 'facts' | 'priority' | 'advice';
  facts: Partial<Profile>;
  weights: Weights;
  required: Criterion[];
}

export const EXAMPLE = 'I am 62 years old and live in Flushing, NY. My income is $24,000 a year. I regularly see Dr. Chen and go to a senior daycare center three times a week. Which health insurance plan should I choose?';
export const GREETING = 'Hello! Tell me a little about yourself and the health insurance decision you are facing. I will check the facts with you and suggest the plan that fits you best.';

export const initialState: ChatState = { stage: 'question', facts: {}, weights: PRESETS[0].weights, required: [] };

const FIELDS: { key: Field; ask: string; min: number; max: number; quick: string[] }[] = [
  { key: 'age', ask: 'How old are you?', min: 18, max: 120, quick: [] },
  { key: 'income', ask: 'What is your household income for a year, before tax?', min: 0, max: 10_000_000, quick: [] },
  { key: 'householdSize', ask: 'How many people are in your household, including you?', min: 1, max: 15, quick: ['Just me', '2 people', '3 people'] },
  { key: 'primaryVisits', ask: 'About how often do you see your primary care doctor?', min: 0, max: 365, quick: ['Once a month', '4 times a year', 'Once a year'] },
  { key: 'specialistVisits', ask: 'And how many times a year do you see a specialist?', min: 0, max: 365, quick: ['8 times a year', '2 times a year', 'Never'] },
];
const nextField = (facts: Partial<Profile>) => FIELDS.find(f => facts[f.key] === undefined);

const WORDS: Record<string, number> = { one: 1, once: 1, two: 2, twice: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, twelve: 12 };

/** Read a single amount from an answer. More than one number is ambiguous, so it returns undefined. */
export function readAmount(text: string, field: Field): number | undefined {
  const t = text.toLowerCase();
  if (field === 'householdSize' && /\b(just|only) me\b|\balone\b|\bmyself\b/.test(t)) return 1;
  const isVisits = field === 'primaryVisits' || field === 'specialistVisits';
  if (isVisits && /\b(never|none|zero|don't|do not)\b/.test(t)) return 0;
  const found = [...t.matchAll(/-?\d[\d,]*(?:\.\d+)?\s*k?\b/g)].map(m => Number(m[0].replace(/[,k\s]/g, '')) * (m[0].endsWith('k') ? 1000 : 1));
  const words = [...t.matchAll(/\b[a-z]+\b/g)].map(m => WORDS[m[0]]).filter(n => n !== undefined);
  const all = found.length ? found : words;
  if (isVisits && !all.length) return /\b(every month|monthly)\b/.test(t) ? 12 : /\b(every week|weekly)\b/.test(t) ? 52 : /\b(every year|yearly)\b/.test(t) ? 1 : undefined;
  if (all.length !== 1) return undefined;
  const perYear = isVisits || field === 'income'
    ? /\b(a|per|every|each) month\b|\bmonthly\b/.test(t) ? 12 : /\b(a|per|every|each) week\b|\bweekly\b/.test(t) ? 52 : 1
    : 1;
  return all[0] * perYear;
}

const valid = (n: number | undefined, key: Field): n is number => {
  const f = FIELDS.find(x => x.key === key)!;
  return n !== undefined && n >= f.min && n <= f.max && (key === 'income' || Number.isInteger(n));
};

const say = (text: string): Reply => ({ kind: 'text', text });
const basisOf = (s: ChatState): Basis => ({ profile: s.facts as Profile, weights: s.weights, required: s.required });
const best = (s: ChatState) => decide(PLANS, s.facts as Profile, s.weights, s.required).ranked[0]?.plan;

interface Turn { state: ChatState; replies: Reply[] }

function start(text: string): Turn {
  const found = extract(text);
  if (!found.inDomain) {
    return { state: initialState, replies: [say('I can only help with choosing health insurance for now. Tell me about yourself and the plan decision you are facing.')] };
  }
  const { age, income, householdSize, doctor, daycare } = found;
  const facts: Partial<Profile> = { doctor, daycare };
  if (valid(age, 'age')) facts.age = age;
  if (valid(income, 'income')) facts.income = income;
  if (valid(householdSize, 'householdSize')) facts.householdSize = householdSize;
  const required: Criterion[] = [
    ...(found.mustKeepDoctor && doctor ? ['doctor' as const] : []),
    ...(found.mustKeepDaycare ? ['daycare' as const] : []),
  ];
  return { state: { ...initialState, stage: 'facts', facts, required }, replies: [{ kind: 'understood', found }, say(nextField(facts)!.ask)] };
}

function collect(state: ChatState, text: string): Turn {
  const field = nextField(state.facts)!;
  const n = readAmount(text, field.key);
  if (!valid(n, field.key)) return { state, replies: [say(`Sorry, I need one number for this. ${field.ask}`)] };
  const facts = { ...state.facts, [field.key]: n };
  const next = nextField(facts);
  if (next) return { state: { ...state, facts }, replies: [say(next.ask)] };
  const profile = facts as Profile;
  return {
    state: { ...state, facts, stage: 'priority' },
    replies: [{ kind: 'eligibility', profile }, { kind: 'plans', profile }, say('These plans differ in ways that matter differently to each person. What matters most to you?')],
  };
}

/** Recalculate after a change and say whether the advice moved. */
function advise(before: ChatState, change: Partial<ChatState>, note = ''): Turn {
  const state: ChatState = { ...before, ...change, stage: 'advice' };
  const was = before.stage === 'advice' ? best(before) : undefined;
  const now = best(state);
  const shift = !was || !now ? '' : was.id === now.id ? `My advice stays the same: ${now.name}.` : `That changes my advice from ${was.name} to ${now.name}.`;
  const lead = [note, shift].filter(Boolean).join(' ');
  return { state, replies: [...(lead ? [say(lead)] : []), { kind: 'recommendation', basis: basisOf(state) }] };
}

export const setWeights = (state: ChatState, weights: Weights): Turn => advise(state, { weights });

const FACT_CHANGES: [RegExp, Field, (n: number) => string][] = [
  [/specialist/i, 'specialistVisits', n => `I have updated your specialist visits to ${n} a year.`],
  [/primary/i, 'primaryVisits', n => `I have updated your primary care visits to ${n} a year.`],
  [/\b(income|earn)/i, 'income', n => `I have updated your income to $${n.toLocaleString('en-US')} a year.`],
  [/household/i, 'householdSize', n => `I have updated your household size to ${n}.`],
];

function followUp(state: ChatState, text: string): Turn {
  const profile = state.facts as Profile;
  const keep = (replies: Reply[]): Turn => ({ state, replies });
  const extracted = extract(text);
  if (extracted.inDomain && extracted.age !== undefined) return start(text);

  const planId = text.match(/\bplan ([a-e])\b/i)?.[1].toUpperCase();
  if (planId) return keep([say(explainPlan(PLANS.find(p => p.id === planId)!, decide(PLANS, profile, state.weights, state.required), profile))]);

  for (const [pattern, key, note] of FACT_CHANGES) {
    if (!pattern.test(text) || !/\d|\b(once|twice|never|monthly|weekly)\b/i.test(text)) continue;
    const n = readAmount(text, key);
    if (!valid(n, key)) return keep([say('I could not read that change. Please give me one number, for example “I see a specialist 30 times a year”.')]);
    const facts = { ...profile, [key]: n };
    const turn = advise(state, { facts }, note(n));
    if (key === 'income' || key === 'householdSize') turn.replies.splice(1, 0, { kind: 'eligibility', profile: facts });
    return turn;
  }

  const active = activeCriteria(profile);
  const about: Criterion | undefined = /\bdr\b|doctor/i.test(text) ? 'doctor' : /day\s?care/i.test(text) ? 'daycare' : undefined;
  if (about) {
    if (!active.includes(about)) return keep([say(`You have not told me about a ${about} yet. Please start over and mention it in your question.`)]);
    const name = about === 'doctor' ? profile.doctor! : 'your daycare';
    const without = state.required.filter(c => c !== about);
    if (/\b(don't|do not|not|no longer|could|can) (?:\w+ )?(need|have|change|switch|give up)|\bflexible\b/i.test(text) && !/\b(can't|cannot|can not|will not|won't)\b/i.test(text))
      return advise(state, { required: without }, `Understood. Keeping ${name} is now a preference, not a requirement.`);
    if (/\b(keep|must|need|have to|can't|cannot|will not|won't)\b/i.test(text))
      return advise(state, { required: [...without, about] }, `Understood. I will only consider plans that let you keep ${name}.`);
  }

  if (/\bown (weights|priorities)\b|\bweights\b/i.test(text)) return keep([say('Set how much each one matters to you.'), { kind: 'weights', basis: basisOf(state) }]);
  if (/\b(advice|recommendation|answer|result)\b.*\bchange\b|sensitiv/i.test(text)) {
    return decide(PLANS, profile, state.weights, state.required).ranked.length > 1
      ? keep([{ kind: 'sensitivity', basis: basisOf(state) }])
      : keep([say('There are not enough ranked plans to compare how the advice would change.')]);
  }
  if (/\b(qualify|eligible|eligibility|medicaid|medicare|essential plan)\b/i.test(text)) return keep([{ kind: 'eligibility', profile }]);
  if (/\b(facts|compare|comparison|all plans)\b/i.test(text)) return keep([{ kind: 'plans', profile }]);

  if (!/\b(not|don't|no)\b/i.test(text)) {
    const preset = /\bequal/i.test(text) ? 0 : /\b(save|saving|cheap\w*|money|cost|price)\b/i.test(text) ? 1 : /\bmy care\b/i.test(text) ? 2 : /\b(big|large) bills?\b|protect/i.test(text) ? 3 : -1;
    if (preset >= 0) return advise(state, { weights: PRESETS[preset].weights });
  }
  return keep([say('I am not sure I understood. You can tell me what matters most, say what you must keep, change a fact about yourself, or ask about one plan.')]);
}

export function respond(state: ChatState, text: string): Turn {
  if (state.stage === 'question') return start(text);
  if (state.stage === 'facts') return collect(state, text);
  return followUp(state, text);
}

/** Suggested answers shown above the text box. */
export function suggestions(state: ChatState): string[] {
  if (state.stage === 'question') return [];
  if (state.stage === 'facts') return nextField(state.facts)!.quick;
  const priorities = PRESETS.filter(p => state.stage === 'priority' || p.weights !== state.weights).map(p => p.name);
  if (state.stage === 'priority') return [...priorities, 'Set my own weights'];
  const { doctor } = state.facts;
  const keepsDoctor = state.required.includes('doctor');
  const top = best(state);
  const other = PLANS.find(p => p.id !== top?.id && p.id === 'B') ?? PLANS[0];
  return [
    ...priorities,
    ...(doctor ? [keepsDoctor ? `I could change from ${doctor}` : `I must keep ${doctor}`] : []),
    ...(top ? [`Why not ${other.name}?`, 'When would your advice change?'] : []),
    'Set my own weights',
  ];
}
