import React from 'react';
import { ELIGIBILITY_SOURCE, PLANS, PLAN_COUNTY, PLAN_SOURCE } from '../data/plans.ts';
import { SourceLink } from './PlanList.tsx';

const STEPS: [string, string][] = [
  ['Read the question', 'I mark each detail as stated, ambiguous or missing, and ask only for what the decision needs.'],
  ['Fill in the comparison', 'I list the plans you may join, then look up each thing that matters to you. Every value keeps its source and status.'],
  ['Turn your ratings into weights', 'Each rating from 0 to 10 is divided by the sum of all your ratings. Anything you will not give up removes the plans that fail it.'],
  ['Score the plans', 'Each value is put on a scale from 0 to 1, multiplied by its weight and added up. The plan with the highest score is your best match.'],
];
const VALUES: [string, React.ReactNode, string][] = [
  ['Plans and service area', <SourceLink to={PLAN_SOURCE} />, 'Published'],
  ['Who may join', <SourceLink to={ELIGIBILITY_SOURCE} />, 'Published'],
  ['Monthly allowance', 'Plan’s Summary of Benefits', 'Reported, not yet confirmed'],
  ['Doctor and day care', 'Insurer’s provider directory', 'Illustrative'],
  ['Medications', 'Federal monthly formulary file', 'Illustrative'],
  ['Transportation', 'Plan’s Evidence of Coverage', 'Illustrative'],
];

export const Sources: React.FC = () => (
  <div className="scroll min-h-0 flex-1 overflow-y-auto">
    <article className="mx-auto max-w-[44rem] px-4 pb-16 pt-6 sm:px-6">
      <h1 className="text-3xl font-semibold">Sources and method</h1>
      <h2 className="mb-3 mt-9 text-xl font-semibold">How a recommendation is made</h2>
      <ol className="space-y-4">{STEPS.map(([name, text], i) => (
        <li key={name} className="grid grid-cols-[1.75rem_1fr]"><span className="font-semibold text-accent">{i + 1}</span><p><span className="font-semibold">{name}.</span> {text}</p></li>
      ))}</ol>
      <h2 className="mb-3 mt-10 text-xl font-semibold">When something cannot be verified</h2>
      <p>I never read “not found” as “no”. The plan gets a range from its lowest to its highest possible score. I recommend a plan only when its lowest score is above every other plan’s highest.</p>
      <h2 className="mb-3 mt-10 text-xl font-semibold">Where the values come from</h2>
      <dl className="divide-y divide-line border-y border-line">{VALUES.map(([name, source, status]) => (
        <div key={name} className="grid gap-x-4 py-3 sm:grid-cols-[12rem_1fr]"><dt className="font-semibold">{name}</dt><dd>{source}<span className="block text-sm text-muted">{status}</span></dd></div>
      ))}</dl>
      <p className="mt-3 text-muted">Illustrative values do not describe what these plans actually cover. Confirm with the plan before you enroll.</p>
      <h2 className="mb-3 mt-10 text-xl font-semibold">Plans in {PLAN_COUNTY}, 2027</h2>
      <ul className="divide-y divide-line border-y border-line">{PLANS.map(p => <li key={p.planId} className="flex items-baseline justify-between gap-4 py-2.5"><span>{p.name}</span><span className="text-sm tabular-nums text-muted">{p.planId}</span></li>)}</ul>
      <h2 className="mb-3 mt-10 text-xl font-semibold">Your information</h2>
      <p>Your decisions are saved in this browser only and are not sent anywhere. You can delete each one from the sidebar. On a shared computer, delete them when you finish.</p>
    </article>
  </div>
);
