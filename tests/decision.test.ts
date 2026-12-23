import test from 'node:test';
import assert from 'node:assert/strict';
import { PLANS } from '../data/plans.ts';
import { activeCriteria, annualCost, bestByCostWeight, decide, preferenceShares } from '../lib/decision.ts';
import { extract } from '../lib/extract.ts';
import { screen } from '../lib/eligibility.ts';
import type { Profile, Weights } from '../types.ts';

const profile: Profile = { age: 62, income: 24000, householdSize: 1, doctor: 'Dr. Chen', daycare: true, primaryVisits: 12, specialistVisits: 8 };
const w = (cost: number, doctor: number, daycare: number, protection: number): Weights => ({ cost, doctor, daycare, protection });
const near = (a: number, b: number) => assert.ok(Math.abs(a - b) < 1e-6, `${a} vs ${b}`);
const utilities = (weights: Weights) =>
  Object.fromEntries(decide(PLANS, profile, weights, []).ranked.map(r => [r.plan.id, r.utility]));

test('annual costs', () => {
  assert.deepEqual(PLANS.slice(0, 4).map(p => annualCost(p, profile)), [1200, 800, 1500, 1000]);
});

test('utilities match hand calculation', () => {
  const u = utilities(w(30, 30, 20, 20));
  near(u.A, 0.70); near(u.D, 0.69); near(u.C, 0.515); near(u.B, 0.38);
});

test('preferences change the recommendation', () => {
  const best = (x: Weights) => decide(PLANS, profile, x, []).ranked[0].plan.id;
  assert.equal(best(w(25, 25, 25, 25)), 'A');
  assert.equal(best(w(80, 5, 10, 5)), 'B');
  assert.equal(best(w(10, 15, 5, 70)), 'C');
});

test('requirements exclude plans; unverified plans are set aside, not failed', () => {
  const d = decide(PLANS, profile, w(80, 5, 10, 5), ['doctor']);
  assert.deepEqual(d.excluded.map(x => x.plan.id), ['B']);
  assert.deepEqual(d.pending.map(x => x.plan.id), ['E']);
  assert.equal(d.ranked[0].plan.id, 'D');
});

test('a doctor missing from the directory is unverified, never out of network', () => {
  const d = decide(PLANS, { ...profile, doctor: 'Dr. Smith' }, w(1, 1, 1, 1), ['doctor']);
  assert.equal(d.excluded.length, 0);
  assert.equal(d.ranked.length, 0);
  assert.equal(d.pending.length, 5);
});

test('criteria the user did not mention are not used', () => {
  assert.deepEqual(activeCriteria({ ...profile, doctor: undefined, daycare: false }), ['cost', 'protection']);
});

test('switching points on the cost weight', () => {
  const weights = w(25, 25, 25, 25);
  const segs = bestByCostWeight(decide(PLANS, profile, weights, []).ranked, weights, activeCriteria(profile));
  assert.deepEqual(segs.map(s => s.planId), ['A', 'D', 'B']);
  near(segs[0].to, 0.4); near(segs[1].to, 0.8);
});

test('preference shares sum to one', () => {
  const s = preferenceShares(decide(PLANS, profile, w(1, 1, 1, 1), []).ranked, activeCriteria(profile));
  near(Object.values(s).reduce((a, b) => a + b, 0), 1);
});

test('extraction', () => {
  const e = extract('I am 62 years old and live in Flushing, NY. My income is $24,000 a year. I regularly see Dr. Chen and go to a senior daycare center three times a week. Which health insurance plan should I choose?');
  assert.equal(e.age, 62); assert.equal(e.location, 'Flushing, NY'); assert.equal(e.income, 24000);
  assert.equal(e.doctor, 'Dr. Chen'); assert.equal(e.daycarePerWeek, 3);
  assert.equal(e.householdSize, undefined); assert.equal(e.mustKeepDoctor, false); assert.ok(e.inDomain);
  assert.equal(extract('I must keep my doctor. Which insurance?').mustKeepDoctor, true);
  assert.equal(extract('Does papaya cure colds?').inDomain, false);
});

test('eligibility screening', () => {
  const status = (p: Profile) => Object.fromEntries(screen(p).map(x => [x.name, x.status]));
  assert.equal(status(profile)['Essential Plan'], 'likely');
  assert.equal(status(profile).Medicare, 'unlikely');
  assert.equal(status({ ...profile, income: 20000 }).Medicaid, 'likely');
  assert.equal(status({ ...profile, age: 66 }).Medicare, 'likely');
});
