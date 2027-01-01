import React from 'react';
import { ArrowRight } from 'lucide-react';
import { STARTERS } from '../lib/chat.ts';
import { Composer } from './Composer.tsx';

export const Home: React.FC<{ onSend: (text: string) => void }> = ({ onSend }) => (
  <div className="scroll flex-1 overflow-y-auto">
    <div className="mx-auto flex min-h-full max-w-2xl flex-col justify-center px-4 pb-16 pt-6 sm:px-6">
      <h1 className="text-balance text-3xl font-semibold leading-tight sm:text-4xl">What do you need from your Medicare plan?</h1>
      <p className="mb-7 mt-3 max-w-prose text-muted">Say it in your own words. I ask for what is missing, then compare the plans you can join. For people with Medicare and Medicaid in Morris County, New Jersey.</p>
      <Composer large placeholder="For example, which doctor or service you want to keep" onSend={onSend} />
      <ul className="mt-5 divide-y divide-line">{STARTERS.map(s => (
        <li key={s}><button onClick={() => onSend(s)} className="group flex w-full items-center gap-4 rounded-lg px-3 py-3 text-left hover:bg-hover">
          <span className="flex-1">{s}</span><ArrowRight className="h-4 w-4 flex-shrink-0 text-muted group-hover:text-accent" />
        </button></li>
      ))}</ul>
    </div>
  </div>
);
