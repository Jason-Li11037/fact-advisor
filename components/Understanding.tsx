import React, { useState } from 'react';
import type { Extracted, Profile } from '../types.ts';
import { usd } from '../lib/labels.ts';
import { Section } from './Section.tsx';

interface Props { found: Extracted; done: boolean; onConfirm: (p: Profile) => void }

export const Understanding: React.FC<Props> = ({ found, done, onConfirm }) => {
  const [age, setAge] = useState('');
  const [income, setIncome] = useState('');
  const [household, setHousehold] = useState('');
  const [primary, setPrimary] = useState('');
  const [specialist, setSpecialist] = useState('');

  const facts: [string, string | undefined][] = [
    ['Decision', 'Choose a health insurance plan'],
    ['Age', found.age?.toString()],
    ['Location', found.location],
    ['Yearly income', found.income === undefined ? undefined : usd(found.income)],
    ['Household size', found.householdSize?.toString()],
    ['Doctor', found.doctor],
    ['Senior daycare', found.daycare ? (found.daycarePerWeek ? `Yes, ${found.daycarePerWeek} times a week` : 'Yes') : undefined],
  ];

  const field = (label: string, value: string, set: (v: string) => void, min: number, max: number) => (
    <label className="block">
      <span className="block text-sm font-medium text-slate-700 mb-1">{label}</span>
      <input type="number" required min={min} max={max} value={value} onChange={e => set(e.target.value)}
        className="w-full p-2.5 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-primary" />
    </label>
  );

  return (
    <Section step={1} title="What we understood" intro="Your question, turned into facts we can work with.">
      <dl className="grid sm:grid-cols-2 gap-x-8">
        {facts.filter(([, v]) => v).map(([k, v]) => (
          <div key={k} className="flex justify-between gap-4 py-2 border-b border-slate-100">
            <dt className="text-slate-600">{k}</dt><dd className="font-medium text-right">{v}</dd>
          </div>
        ))}
      </dl>
      <form className="mt-6 bg-blue-50 rounded-xl p-5" onSubmit={e => {
        e.preventDefault();
        onConfirm({
          age: found.age ?? Number(age), income: found.income ?? Number(income),
          householdSize: found.householdSize ?? Number(household), doctor: found.doctor, daycare: found.daycare,
          primaryVisits: Number(primary), specialistVisits: Number(specialist),
        });
      }}>
        <h3 className="font-bold mb-3">We still need to know</h3>
        <div className="grid sm:grid-cols-3 gap-4 items-end">
          {found.age === undefined && field('Your age', age, setAge, 18, 120)}
          {found.income === undefined && field('Yearly income ($)', income, setIncome, 0, 10000000)}
          {found.householdSize === undefined && field('People in your household', household, setHousehold, 1, 15)}
          {field('Primary care visits a year', primary, setPrimary, 0, 100)}
          {field('Specialist visits a year', specialist, setSpecialist, 0, 100)}
        </div>
        <button className="mt-4 px-5 py-2.5 rounded-lg font-medium bg-primary text-white hover:bg-blue-700">{done ? 'Update' : 'Compare plans'}</button>
      </form>
    </Section>
  );
};
