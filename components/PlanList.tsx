import React from 'react';
import type { Profile } from '../types.ts';
import { ELIGIBILITY_SOURCE, PLAN_SOURCE } from '../data/plans.ts';
import { findPlans } from '../lib/tools.ts';

const Link: React.FC<{ to: { label: string; url: string } }> = ({ to }) => <a href={to.url} target="_blank" rel="noreferrer" className="text-primary underline">{to.label}</a>;

export const PlanList: React.FC<{ profile: Profile }> = ({ profile }) => {
  const plans = findPlans(profile.county);
  return <>
    <p className="mb-3">Based on your information, you may be eligible for these {plans.length} plans in {profile.county} for 2027:</p>
    <ol>{plans.map((p, i) => (
      <li key={p.planId} className="flex items-baseline gap-3 py-2 border-t border-slate-100">
        <span className="w-5 text-slate-600 tabular-nums">{i + 1}</span><span className="flex-1 font-medium">{p.name}</span><span className="text-slate-600 tabular-nums">{p.planId}</span>
      </li>
    ))}</ol>
    <p className="text-sm text-slate-600 mt-3">Plans and service area: <Link to={PLAN_SOURCE} />. Eligibility rules: <Link to={ELIGIBILITY_SOURCE} />.</p>
  </>;
};
