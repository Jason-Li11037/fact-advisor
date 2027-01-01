import React from 'react';
import type { Profile } from '../types.ts';
import { ELIGIBILITY_SOURCE, PLAN_SOURCE } from '../data/plans.ts';
import { findPlans } from '../lib/tools.ts';

export const SourceLink: React.FC<{ to: { label: string; url: string } }> = ({ to }) => <a href={to.url} target="_blank" rel="noreferrer" className="text-accent underline underline-offset-2">{to.label}</a>;

export const PlanList: React.FC<{ profile: Profile }> = ({ profile }) => {
  const plans = findPlans(profile.county);
  return <>
    <p>Based on your information, you may be eligible for these {plans.length} plans in {profile.county} for 2027:</p>
    <ul className="mt-3 divide-y divide-line border-y border-line">{plans.map(p => (
      <li key={p.planId} className="flex items-baseline justify-between gap-4 py-2.5"><span className="font-semibold">{p.name}</span><span className="whitespace-nowrap text-sm tabular-nums text-muted">{p.planId}</span></li>
    ))}</ul>
    <p className="mt-3 text-sm text-muted">Plans and service area: <SourceLink to={PLAN_SOURCE} />. Eligibility rules: <SourceLink to={ELIGIBILITY_SOURCE} />.</p>
  </>;
};
