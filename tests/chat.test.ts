import test from 'node:test';
import assert from 'node:assert/strict';
import { QUESTION, STARTERS, decideFor, explain, followUps, initialState, profileOf, promptFor, respond, setRatings, summary, type Basis, type ChatState } from '../lib/chat.ts';
import { contributions, decide } from '../lib/decision.ts';
import { scoreText } from '../lib/labels.ts';
import type { Ratings } from '../types.ts';

const MEDS = 'Metformin 500 mg, losartan 50 mg, atorvastatin 20 mg, amlodipine 5 mg and sitagliptin 100 mg';
const FACTS = [QUESTION, '07940', 'Yes, I have both', 'No', 'Dr. Li, in Madison', 'Yes, that is my doctor', 'Maple Lane Adult Day Center', MEDS];
const REPORT: Ratings = { doctor: 7, daycare: 6, medications: 3, allowance: 2, transportation: 2 };
const talk = (lines: string[], from: ChatState = initialState) => lines.reduce((s, l) => respond(s, l).state, from);
const basis = (s: ChatState): Basis => ({ profile: profileOf(s), ratings: s.ratings, required: s.required });
const scores = (b: Basis) => Object.fromEntries(decideFor(b).ranked.map(r => [r.plan.short, scoreText(r)]));
const ready = talk([...FACTS, 'No, I am flexible']);

test('the conversation asks for each missing fact, then lists five plans', () => {
  const before = talk(FACTS.slice(0, -1));
  assert.equal(before.stage, 'facts');
  const turn = respond(before, MEDS);
  assert.equal(turn.state.stage, 'constraints');
  assert.deepEqual(turn.replies.map(r => r.kind), ['plans', 'text']);
  assert.equal(profileOf(turn.state).medications.length, 5);
});

test('scores match the technical report', () => {
  const s = setRatings(ready, REPORT).state;
  assert.deepEqual(scores(basis(s)), { Wellpoint: '99.0', Horizon: '70.0', Aetna: '63.5', UHC: '62.0', Wellcare: '55.3' });
  assert.deepEqual(Object.values(decideFor(basis(s)).weights), [0.35, 0.3, 0.15, 0.1, 0.1]);
});

test('the starting ratings are the ones in the technical report', () => {
  assert.deepEqual(ready.ratings, REPORT);
  assert.deepEqual(scores(basis(setRatings(ready, ready.ratings).state)), { Wellpoint: '99.0', Horizon: '70.0', Aetna: '63.5', UHC: '62.0', Wellcare: '55.3' });
});

test('the points shown for each criterion add up to the score', () => {
  const b = basis(setRatings(ready, REPORT).state), d = decideFor(b);
  for (const r of d.ranked) assert.ok(Math.abs(contributions(r, d, b.profile).reduce((s, x) => s + x.low, 0) - r.low * 100) < 1e-9);
});

test('typed ratings work like the sliders, and out-of-range numbers are refused', () => {
  assert.deepEqual(respond(ready, '7, 6, 3, 2, 2').state.ratings, REPORT);
  assert.equal(respond(ready, '7, 6, 3, 2, 12').state.stage, 'ratings');
  assert.equal(respond(ready, '7, 6').state.stage, 'ratings');
  const later = respond(setRatings(ready, REPORT).state, 'Doctor 0, day care 0, medications 0, allowance 10, transportation 0').state;
  assert.equal(decideFor(basis(later)).best?.plan.short, 'Horizon');
});

test('no preference, or all zeros, gives equal weights', () => {
  const zero: Ratings = { doctor: 0, daycare: 0, medications: 0, allowance: 0, transportation: 0 };
  for (const s of [respond(ready, 'I have no preference').state, setRatings(ready, zero).state])
    assert.deepEqual(Object.values(decideFor(basis(s)).weights), [0.2, 0.2, 0.2, 0.2, 0.2]);
});

test('a hard constraint removes plans without rescaling the rest', () => {
  const s = respond(setRatings(ready, REPORT).state, 'I will not change my day care center').state;
  assert.deepEqual(scores(basis(s)), { Wellpoint: '99.0', Aetna: '63.5', UHC: '62.0' });
  assert.deepEqual(decideFor(basis(s)).excluded.map(x => x.row.plan.short).sort(), ['Horizon', 'Wellcare']);
  assert.equal(Object.keys(scores(basis(respond(s, 'I could change my day care center').state))).length, 5);
});

test('the explanation says what is kept and what the alternative costs', () => {
  const { headline, body } = explain(basis(setRatings(ready, REPORT).state));
  assert.equal(headline, 'Your best match is Wellpoint Full Dual Advantage.');
  assert.equal(body, 'It keeps your doctor, keeps your day care center and covers all 5 medications. Horizon offers $30 more per month, but it does not include your day care center.');
});

test('advice follows the ratings', () => {
  const money = setRatings(setRatings(ready, REPORT).state, { doctor: 0, daycare: 0, medications: 0, allowance: 10, transportation: 0 });
  assert.deepEqual(money.replies[0], { kind: 'text', text: 'That changes my advice from Wellpoint Full Dual Advantage to Horizon NJ TotalCare.' });
});

test('an unknown doctor is unverified, gives a range, and blocks a premature recommendation', () => {
  const s = setRatings(talk([...FACTS.slice(0, 4), 'Dr. Wong, in Chatham', ...FACTS.slice(6), 'No, I am flexible']), REPORT).state;
  const d = decideFor(basis(s));
  assert.equal(scoreText(d.ranked[0]), '64.0–99.0');
  assert.equal(d.best, undefined);
  assert.match(explain(basis(s)).body, /Dr\. Wong could not be verified/);
});

test('a wide lead still allows a recommendation when a value is unverified', () => {
  const p = { ...profileOf(ready), doctor: 'Dr. Wong' };
  assert.equal(decide(p, { doctor: 1, daycare: 9, medications: 1, allowance: 1, transportation: 9 }, []).best, undefined);
  assert.equal(decide({ ...p, center: 'Maple Lane Adult Day Center' }, { doctor: 0, daycare: 6, medications: 3, allowance: 2, transportation: 2 }, []).best?.plan.short, 'Wellpoint');
});

test('people who do not qualify are told so', () => {
  assert.equal(talk([QUESTION, '07940', 'No, only Medicare']).stage, 'ineligible');
  assert.equal(talk([QUESTION, '07940', 'Yes, I have both', 'Yes']).stage, 'ineligible');
});

test('bad answers are asked again and other counties are refused', () => {
  for (const bad of ['not sure', '10001']) assert.equal(talk([QUESTION, bad]).answers.zip, undefined);
  assert.equal(talk(['What is the weather?']).stage, 'question');
  assert.equal(talk([...FACTS.slice(0, 5), 'No']).answers.doctor, undefined);
});

test('only what the person mentioned is asked for', () => {
  const s = talk(['Which Medicare plan should I choose?', '07940', 'yes', 'no', 'I take none']);
  assert.equal(s.stage, 'constraints');
  assert.deepEqual(decideFor(basis(s)).criteria, ['allowance', 'transportation']);
});

test('every suggested answer is understood', () => {
  for (const line of STARTERS) assert.equal(respond(initialState, line).state.stage, 'facts', line);
  let s = initialState;
  for (const line of FACTS) {
    s = respond(s, line).state;
    for (const option of promptFor(s)!.options) assert.notDeepEqual(respond(s, option).state, s, option);
  }
  assert.deepEqual(respond(s, 'I will not change my doctor or my day care center').state.required, ['doctor', 'daycare']);
  s = setRatings(ready, REPORT).state;
  for (const option of followUps(s)) {
    const r = respond(s, option).replies[0];
    assert.ok(r.kind !== 'text' || !r.text.startsWith('I am not sure'), option);
  }
});

test('a saved decision shows its progress', () => {
  assert.deepEqual(summary(talk(FACTS.slice(0, 2))), { title: 'Doctor and day care', status: 'Question 2 of 6' });
  assert.equal(summary(setRatings(ready, REPORT).state).status, 'Best match: Wellpoint');
});
