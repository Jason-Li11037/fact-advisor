import test from 'node:test';
import assert from 'node:assert/strict';
import { PLANS } from '../data/plans.ts';
import { EXAMPLE, initialState, readAmount, respond, suggestions, type ChatState, type Reply } from '../lib/chat.ts';
import { decide } from '../lib/decision.ts';

const talk = (lines: string[]) => {
  let state: ChatState = initialState, replies: Reply[] = [];
  for (const line of lines) ({ state, replies } = respond(state, line));
  return { state, replies };
};
const intake = [EXAMPLE, 'Just me', 'Once a month', '8 times a year'];
const advice = (lines: string[]) => {
  const r = talk([...intake, ...lines]).replies.find(x => x.kind === 'recommendation');
  assert.ok(r?.kind === 'recommendation');
  return decide(PLANS, r.basis.profile, r.basis.weights, r.basis.required).ranked[0].plan.id;
};
const text = (replies: Reply[]) => replies.map(r => (r.kind === 'text' ? r.text : '')).join(' ');

test('asks for one missing fact at a time, then shows the plans', () => {
  assert.match(text(talk([EXAMPLE]).replies), /household/);
  const { state, replies } = talk(intake);
  assert.deepEqual([state.facts.householdSize, state.facts.primaryVisits, state.facts.specialistVisits], [1, 12, 8]);
  assert.deepEqual(replies.map(r => r.kind), ['eligibility', 'plans', 'text']);
});

test('the scripted conversation', () => {
  assert.equal(advice(['Consider everything equally']), 'A');
  assert.equal(advice(['Consider everything equally', 'Save money']), 'B');
  assert.equal(advice(['Save money', 'I must keep Dr. Chen']), 'D');
  assert.equal(advice(['Save money', 'I must keep Dr. Chen', 'I could change from Dr. Chen']), 'B');
  assert.equal(advice(['Save money', "I can't give up my doctor"]), 'D');
  assert.equal(advice(['Avoid big bills']), 'C');
  assert.equal(advice(['Save money', 'What if I see a specialist 30 times a year?']), 'D');
});

test('says whether the advice moved', () => {
  assert.match(text(talk([...intake, 'Consider everything equally', 'Save money']).replies), /from Plan A to Plan B/);
  assert.match(text(talk([...intake, 'Consider everything equally', 'Keep my care']).replies), /stays the same: Plan A/);
});

test('explains one plan', () => {
  assert.match(text(talk([...intake, 'Consider everything equally', 'Why not Plan B?']).replies), /costs \$400 less a year.*does not include Dr\. Chen/);
  assert.match(text(talk([...intake, 'Save money', 'Why not Plan E?']).replies), /could not verify/);
});

test('every suggestion is understood', () => {
  for (const lines of [intake, [...intake, 'Save money'], [...intake, 'Save money', 'I must keep Dr. Chen'], [...intake, 'Avoid big bills']]) {
    const { state } = talk(lines);
    for (const s of suggestions(state)) assert.doesNotMatch(text(respond(state, s).replies), /not sure I understood/, s);
  }
});

test('unclear answers are asked again, never guessed', () => {
  assert.equal(readAmount('between 10 and 12', 'primaryVisits'), undefined);
  assert.equal(readAmount('twice a month', 'primaryVisits'), 24);
  assert.equal(readAmount('$2,000 a month', 'income'), 24000);
  assert.equal(readAmount('24k', 'income'), 24000);
  assert.match(text(talk([EXAMPLE, 'a few']).replies), /one number/);
  assert.match(text(talk([EXAMPLE, '-1']).replies), /one number/);
  assert.match(text(talk([...intake, 'Tell me a joke']).replies), /not sure I understood/);
  assert.equal(talk(['Does papaya cure colds?']).state.stage, 'question');
});
