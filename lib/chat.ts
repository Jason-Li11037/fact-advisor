import type { Criterion, Profile, Ratings, Scored } from '../types.ts';
import { CENTER, DOCTOR } from '../data/plans.ts';
import { decide, type Decision } from './decision.ts';
import { LABEL, list, scoreText } from './labels.ts';
import { ALL_CRITERIA, criteriaFor, findCenter, findCounty, findDoctor, findDrugs } from './tools.ts';

/** Everything one answer was based on, so earlier answers stay as they were given. */
export interface Basis { profile: Profile; ratings: Ratings; required: Criterion[] }
export interface Mentioned { doctor: boolean; daycare: boolean; visits?: string }

export type Reply =
  | { kind: 'text'; text: string }
  | { kind: 'template'; mentioned: Mentioned }
  | { kind: 'plans'; profile: Profile }
  | { kind: 'ratings'; basis: Basis }
  | { kind: 'matrix'; basis: Basis }
  | { kind: 'advice'; basis: Basis };

type Field = 'zip' | 'coverage' | 'pace' | 'doctor' | 'center' | 'medications';

export interface ChatState {
  stage: 'question' | 'facts' | 'constraints' | 'ratings' | 'advice' | 'ineligible';
  mentioned: Mentioned;
  answers: { zip?: string; coverage?: true; pace?: true; doctor?: string; center?: string; medications?: string[] };
  /** A match the user still has to confirm. */
  confirming: boolean;
  ratings: Ratings;
  required: Criterion[];
}

export const QUESTION = 'I need to keep seeing my doctor and go to my adult day care center three times a week. Which plan should I choose?';
export const STARTERS = [QUESTION, 'I do not want to lose my doctor. Which Medicare plan should I choose?', 'Which Medicare plan covers all of my medications?'];
/** Starting point for the sliders: the same ratings as the worked case in the technical report (35, 30, 15, 10 and 10%). */
export const START: Ratings = { doctor: 7, daycare: 6, medications: 3, allowance: 2, transportation: 2 };
const EVEN: Ratings = { doctor: 5, daycare: 5, medications: 5, allowance: 5, transportation: 5 };

export const initialState: ChatState = {
  stage: 'question', mentioned: { doctor: false, daycare: false }, answers: {}, confirming: false, ratings: START, required: [],
};

const FIELDS: { key: Field; ask: string; options?: string[] }[] = [
  { key: 'zip', ask: 'What is your ZIP code? Plans differ from county to county.' },
  { key: 'coverage', ask: 'Do you have Medicare Parts A and B, and also full NJ Medicaid benefits?', options: ['Yes, I have both', 'No, only Medicare'] },
  { key: 'pace', ask: 'Are you enrolled in PACE, the Program of All-Inclusive Care for the Elderly?', options: ['No', 'Yes'] },
  { key: 'doctor', ask: 'What is your doctor’s name, and where is the office?' },
  { key: 'center', ask: 'What is the name of your day care center?' },
  { key: 'medications', ask: 'You did not mention medications, but they can change which plan fits. Which ones do you take, and at what dose?' },
];
const fieldsFor = (m: Mentioned) => FIELDS.filter(f => (f.key === 'doctor' ? m.doctor : f.key === 'center' ? m.daycare : true));
const nextField = (s: ChatState) => fieldsFor(s.mentioned).find(f => s.answers[f.key] === undefined);

const say = (text: string): Reply => ({ kind: 'text', text });
interface Turn { state: ChatState; replies: Reply[] }

export const profileOf = (s: ChatState): Profile => ({
  zip: s.answers.zip!, county: findCounty(s.answers.zip!)!, doctor: s.answers.doctor, center: s.answers.center, medications: s.answers.medications ?? [],
});
const basisOf = (s: ChatState): Basis => ({ profile: profileOf(s), ratings: s.ratings, required: s.required });

const isNo = (t: string) => /^\s*(no|nope|not)\b|\b(don't|do not|only medicare|only medicaid|neither)\b/i.test(t);
const isYes = (t: string) => /^\s*(yes|yeah|yep|correct|right|i do|i have both|both)\b/i.test(t);

const CONSTRAINT_ASK = 'Is there anything you will not give up? I remove every plan that fails it.';
const RATING_ASK = 'How much does each of these matter to you, from 0 to 10? Set one to 0 to leave it out.';
const ratingIntro = (m: Mentioned) => `${RATING_ASK} ${m.doctor || m.daycare ? 'As a starting point, I rated what you mentioned higher and added a few things people often forget.' : 'I added a few things people often forget.'}`;
function readRatings(text: string, active: Criterion[]): Ratings | undefined {
  const n = (text.match(/\b\d+\b/g) ?? []).map(Number);
  return n.length === active.length && n.every(x => x <= 10) ? { ...EVEN, ...Object.fromEntries(active.map((c, i) => [c, n[i]])) } as Ratings : undefined;
}

function start(text: string): Turn {
  const t = text.toLowerCase();
  const mentioned: Mentioned = {
    doctor: /\bdoctor|\bphysician|\bdr\b/.test(t),
    daycare: /\bday\s?care\b/.test(t),
    visits: t.match(/\b(once|twice|(?:one|two|three|four|five|six|\d+) times?) (?:a|per) week\b/)?.[0],
  };
  if (!mentioned.doctor && !mentioned.daycare && !/\b(plan|insurance|medicare|medicaid|coverage)\b/.test(t)) {
    return { state: initialState, replies: [say('I can only help with choosing a Medicare plan for now. Tell me what you need from your plan.')] };
  }
  const state: ChatState = { ...initialState, stage: 'facts', mentioned };
  return { state, replies: [{ kind: 'template', mentioned }, say(nextField(state)!.ask)] };
}

/** Store one answer and ask for the next missing field, or move on to the plans. */
function record(state: ChatState, answers: ChatState['answers'], note?: string): Turn {
  const next: ChatState = { ...state, answers: { ...state.answers, ...answers }, confirming: false };
  const before = note ? [say(note)] : [];
  const field = nextField(next);
  if (field) return { state: next, replies: [...before, say(field.ask)] };
  return { state: { ...next, stage: 'constraints' }, replies: [...before, { kind: 'plans', profile: profileOf(next) }, say(CONSTRAINT_ASK)] };
}

const stop = (state: ChatState, text: string): Turn => ({ state: { ...state, stage: 'ineligible' }, replies: [say(text)] });

function collect(state: ChatState, text: string): Turn {
  const field = nextField(state)!;
  const again = (why: string): Turn => ({ state, replies: [say(`${why} ${field.ask}`)] });
  switch (field.key) {
    case 'zip': {
      const zip = text.match(/\b\d{5}\b/)?.[0];
      if (!zip) return again('I need a five-digit ZIP code.');
      const county = findCounty(zip);
      return county ? record(state, { zip }, `${zip} is in ${county}, New Jersey.`) : again(`I only have plan data for Morris County, New Jersey, so I cannot compare plans for ${zip} yet.`);
    }
    case 'coverage':
      if (isNo(text)) return stop(state, 'The plans I compare are for people who have both Medicare Parts A and B and full NJ Medicaid benefits, so none of them fits. Your State Health Insurance Assistance Program can help you with other plans. Choose “New decision” to try again.');
      return isYes(text) ? record(state, { coverage: true }) : again('Please answer yes or no.');
    case 'pace':
      if (isYes(text)) return stop(state, 'People enrolled in PACE cannot also join one of these plans. Please speak with your PACE provider before you change anything.');
      return isNo(text) ? record(state, { pace: true }) : again('Please answer yes or no.');
    case 'doctor': {
      if (state.confirming) {
        if (isYes(text)) return record(state, { doctor: DOCTOR.name });
        if (isNo(text)) return { state: { ...state, confirming: false }, replies: [say('Thank you for checking. Please give me the full name and the town of the office.')] };
      }
      if (findDoctor(text)) return { state: { ...state, confirming: true }, replies: [say(`I found ${DOCTOR.name}, ${DOCTOR.detail}. Several doctors can share a name, so please confirm: is this your doctor?`)] };
      const name = text.split(/,| in | at /)[0].trim().slice(0, 60);
      if (!/[a-z]{2}/i.test(name) || isYes(text) || isNo(text)) return again('I need a name to look up.');
      return record(state, { doctor: name }, `I could not find ${name} in the directories I have. I will mark this as unverified, not as out of network.`);
    }
    case 'center': {
      if (findCenter(text)) return record(state, { center: CENTER.name });
      const name = text.trim().slice(0, 60);
      if (!/[a-z]{2}/i.test(name) || isYes(text) || isNo(text)) return again('I need a name to look up.');
      return record(state, { center: name }, `I could not find ${name} in the directories I have. I will mark it as unverified, not as out of network.`);
    }
    case 'medications': {
      if (/\b(none|nothing|no medications?)\b/i.test(text) || /^\s*no\b/i.test(text)) return record(state, { medications: [] });
      const drugs = findDrugs(text);
      if (!drugs.length) return again('I could not match that to a medication.');
      const missed = text.split(/,|\band\b/i).map(x => x.replace(/\d+(\.\d+)?\s*(mg|mcg|g|ml)\b/gi, '').trim()).filter(x => /[a-z]{3}/i.test(x) && !findDrugs(x).length);
      return record(state, { medications: drugs }, missed.length ? `I matched ${list(drugs)}. I could not match ${list(missed)}, so it is not counted.` : undefined);
    }
  }
}

function readConstraints(text: string, p: Profile): Criterion[] | undefined {
  if (/\b(nothing|none|no|flexible)\b/i.test(text) && !/\bnot (change|give up|switch)\b/i.test(text)) return [];
  const active = criteriaFor(p);
  const found = active.filter(c => ({
    doctor: /\bdoctor|\bdr\b/i, daycare: /\bday\s?care|\bcenter\b/i, medications: /\bmedications?|\bdrugs?\b/i, allowance: /(?!)/, transportation: /\btransport|\brides?\b/i,
  })[c].test(text));
  return found.length ? found : undefined;
}

/** Recalculate and, after the first answer, say whether the advice moved. */
function advise(before: ChatState, change: Partial<ChatState>): Turn {
  const state: ChatState = { ...before, ...change, stage: 'advice' };
  const basis = basisOf(state);
  const now = decideFor(basis).best?.plan;
  let lead: Reply[] = [];
  if (before.stage === 'advice') {
    const was = decideFor(basisOf(before)).best?.plan;
    if (was && now) lead = [say(was === now ? `My advice stays the same: ${now.name}.` : `That changes my advice from ${was.name} to ${now.name}.`)];
  }
  return { state, replies: [...lead, { kind: 'advice', basis }, { kind: 'matrix', basis }] };
}

export const decideFor = (b: Basis): Decision => decide(b.profile, b.ratings, b.required);
export const setRatings = (state: ChatState, ratings: Ratings): Turn => advise(state, { ratings });

const own = (c: Criterion, p: Profile) => ({
  doctor: p.doctor!, daycare: p.center!, medications: 'your medications', allowance: 'the allowance', transportation: 'rides to appointments',
})[c];

/** What a plan does not do for this person, in words. */
function gaps(s: Pick<Scored, 'entries' | 'plan'>, p: Profile, criteria: Criterion[]): string[] {
  const e = s.entries, out: string[] = [];
  if (criteria.includes('doctor') && e.doctor.value === 0) out.push(`does not include ${p.doctor}`);
  if (criteria.includes('daycare') && e.daycare.value === 0) out.push('does not include your day care center');
  if (criteria.includes('medications') && e.medications.value! < p.medications.length) out.push(`covers ${e.medications.value} of your ${p.medications.length} medications`);
  if (e.transportation.value === 0) out.push('does not meet your need for rides');
  return out;
}

/** The recommendation in plain words, written only from the matrix and the scores. */
export function explain(b: Basis): { headline: string; body: string } {
  const d = decideFor(b), p = b.profile;
  if (!d.ranked.length) return { headline: 'No plan meets everything you will not give up.', body: 'Tell me which requirement could be flexible, and I will compare the plans again.' };
  if (!d.best) {
    const open = d.criteria.filter(c => d.ranked.some(r => r.entries[c].value === null));
    return open.length
      ? { headline: 'I cannot recommend one plan yet.', body: `The score ranges overlap because ${list(open.map(c => own(c, p)))} could not be verified. Please ask ${open.includes('doctor') ? 'the doctor’s office' : 'the center'} which of these plans it accepts, starting with ${d.ranked[0].plan.name}.` }
      : { headline: 'The top plans are tied.', body: 'Change your ratings a little and I will compare them again.' };
  }
  const best = d.best, e = best.entries;
  const good = [
    d.criteria.includes('doctor') && e.doctor.value === 1 && 'keeps your doctor',
    d.criteria.includes('daycare') && e.daycare.value === 1 && 'keeps your day care center',
    d.criteria.includes('medications') && `covers ${e.medications.value === p.medications.length ? `all ${p.medications.length}` : `${e.medications.value} of ${p.medications.length}`} medications`,
  ].filter((x): x is string => !!x);
  // Medication coverage is already stated above, so only the other gaps are repeated here.
  const missing = gaps(best, p, d.criteria).filter(m => !m.startsWith('covers'));
  const parts = [`It ${list(good.length ? good : ['has the highest score for your ratings'])}.`];
  if (missing.length) parts.push(`Please note that it ${list(missing)}.`);
  const higher = [...d.ranked.filter(r => r !== best), ...d.excluded.map(x => x.row)]
    .filter(r => r.entries.allowance.value! > e.allowance.value!).sort((a, z) => z.entries.allowance.value! - a.entries.allowance.value!)[0];
  if (higher) {
    const lost = gaps(higher, p, d.criteria);
    parts.push(`${higher.plan.short} offers $${higher.entries.allowance.value! - e.allowance.value!} more per month${lost.length ? `, but it ${list(lost)}` : ''}.`);
  }
  return { headline: `Your best match is ${best.plan.name}.`, body: parts.join(' ') };
}

function calculation(b: Basis, name: string): string | undefined {
  const d = decideFor(b), r = d.ranked.find(x => x.plan.short.toLowerCase() === name.toLowerCase());
  if (!r) {
    const out = d.excluded.find(x => x.row.plan.short.toLowerCase() === name.toLowerCase());
    return out && `I removed ${out.row.plan.name} because it does not let you keep ${list(out.failed.map(c => own(c, b.profile)))}.`;
  }
  const highest = Math.max(...[...d.ranked, ...d.excluded.map(x => x.row)].map(x => x.entries.allowance.value!));
  const terms = d.criteria.map(c => {
    const x = r.entries[c];
    const u = x.value === null ? '(0 to 1)' : c === 'medications' ? x.shown : c === 'allowance' ? `${x.value}/${highest}` : x.shown;
    return `${LABEL[c].toLowerCase()} ${d.weights[c].toFixed(2)} × ${u}`;
  });
  const missing = gaps(r, b.profile, d.criteria);
  return `${r.plan.name} scores ${scoreText(r)} out of 100: ${terms.join(' + ')}.${missing.length ? ` It loses points because it ${list(missing)}.` : ''}`;
}

function followUp(state: ChatState, text: string): Turn {
  const b = basisOf(state), p = b.profile;
  const keep = (...replies: Reply[]): Turn => ({ state, replies });
  const ratings = readRatings(text, criteriaFor(p));
  if (ratings) return advise(state, { ratings });
  const plan = text.match(/\b(wellpoint|horizon|aetna|uhc|wellcare)\b/i)?.[0];
  if (plan) return keep(say(calculation(b, plan)!));
  if (/\brating|\bweights?\b|\bpriorit/i.test(text)) return keep(say(RATING_ASK), { kind: 'ratings', basis: b });
  if (/\b(could|can|might|willing to) (change|switch|give up)\b/i.test(text)) {
    const freed = readConstraints(text, p) ?? [];
    return advise(state, { required: state.required.filter(c => !freed.includes(c)) });
  }
  if (/\b(keep|must|will not|won't|can't|cannot|not change)\b/i.test(text)) {
    const added = readConstraints(text, p);
    if (added?.length) return advise(state, { required: ALL_CRITERIA.filter(c => state.required.includes(c) || added.includes(c)) });
  }
  if (/\b(eligible|which plans|all plans)\b/i.test(text)) return keep({ kind: 'plans', profile: p });
  return keep(say('I am not sure I understood. You can ask how a plan was scored, say what you will not give up, or change your ratings.'));
}

export function respond(state: ChatState, text: string): Turn {
  switch (state.stage) {
    case 'question': return start(text);
    case 'facts': return collect(state, text);
    case 'ineligible': return { state, replies: [say('Please choose “New decision” to ask something else.')] };
    case 'constraints': {
      const required = readConstraints(text, profileOf(state));
      if (!required) return { state, replies: [say(`I can hold a plan to keeping your doctor, your day care center, your medications or your rides. ${CONSTRAINT_ASK}`)] };
      const next: ChatState = { ...state, required, stage: 'ratings' };
      return { state: next, replies: [say(ratingIntro(state.mentioned)), { kind: 'ratings', basis: basisOf(next) }] };
    }
    case 'ratings': {
      if (/\b(no preference|equal|same)\b/i.test(text)) return advise(state, { ratings: EVEN });
      const active = criteriaFor(profileOf(state)), ratings = readRatings(text, active);
      if (ratings) return advise(state, { ratings });
      return { state, replies: [say(`Please use the sliders above, or give me ${active.length} numbers from 0 to 10 in this order: ${list(active.map(c => LABEL[c].toLowerCase()))}.`)] };
    }
    case 'advice': return followUp(state, text);
  }
}

/** What the message box should help with next. */
export interface Prompt { field: Field | 'confirm' | 'constraints'; step?: number; total?: number; options: string[] }
export function promptFor(state: ChatState): Prompt | undefined {
  if (state.stage === 'facts') {
    const field = nextField(state)!, all = fieldsFor(state.mentioned);
    const at = { step: all.indexOf(field) + 1, total: all.length };
    return state.confirming ? { field: 'confirm', ...at, options: ['Yes, that is my doctor', 'No'] } : { field: field.key, ...at, options: field.options ?? [] };
  }
  if (state.stage !== 'constraints') return undefined;
  const active = criteriaFor(profileOf(state)), daycare = active.includes('daycare'), doctor = active.includes('doctor');
  return { field: 'constraints', options: [
    'No, I am flexible',
    ...(daycare ? ['I will not change my day care center'] : []), ...(doctor ? ['I will not change my doctor'] : []),
    ...(daycare && doctor ? ['I will not change my doctor or my day care center'] : []),
  ] };
}

/** Follow-up questions offered under the latest answer. */
export function followUps(state: ChatState): string[] {
  if (state.stage !== 'advice') return [];
  const active = criteriaFor(profileOf(state)), { ranked: [top, second] } = decideFor(basisOf(state));
  const flip = (c: Criterion, what: string) => (!active.includes(c) ? [] : [state.required.includes(c) ? `I could change my ${what}` : `I will not change my ${what}`]);
  return [
    ...(top ? [`How was ${top.plan.short} scored?`] : []), ...(second ? [`Why not ${second.plan.short}?`] : []),
    ...flip('daycare', 'day care center'), ...flip('doctor', 'doctor'), 'Change my ratings',
  ];
}

/** Name and progress of a saved decision, for the sidebar. */
export function summary(s: ChatState): { title: string; status: string } {
  const { doctor, daycare } = s.mentioned;
  const title = s.stage === 'question' ? 'New decision' : doctor && daycare ? 'Doctor and day care' : doctor ? 'Keep my doctor' : daycare ? 'Keep my day care' : 'Choose a Medicare plan';
  const p = promptFor(s);
  if (s.stage === 'facts') return { title, status: `Question ${p!.step} of ${p!.total}` };
  if (s.stage === 'advice') { const best = decideFor(basisOf(s)).best; return { title, status: best ? `Best match: ${best.plan.short}` : 'No clear match yet' }; }
  return { title, status: { question: 'Not started', constraints: 'Ready to compare', ratings: 'Ready to compare', ineligible: 'Not eligible' }[s.stage] };
}
