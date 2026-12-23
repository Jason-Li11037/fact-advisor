import React, { useState } from 'react';
import type { Criterion, Extracted, Profile, Weights } from './types.ts';
import { PLANS } from './data/plans.ts';
import { activeCriteria, decide } from './lib/decision.ts';
import { extract } from './lib/extract.ts';
import { PRESETS } from './lib/labels.ts';
import { Header } from './components/Header.tsx';
import { QuestionInput } from './components/QuestionInput.tsx';
import { Understanding } from './components/Understanding.tsx';
import { Evidence } from './components/Evidence.tsx';
import { Recommendation } from './components/Recommendation.tsx';
import { Sensitivity } from './components/Sensitivity.tsx';

const EXAMPLE = 'I am 62 years old and live in Flushing, NY. My income is $24,000 a year. I regularly see Dr. Chen and go to a senior daycare center three times a week. Which health insurance plan should I choose?';

function App() {
  const [question, setQuestion] = useState('');
  const [asked, setAsked] = useState(0);
  const [found, setFound] = useState<Extracted | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [weights, setWeights] = useState<Weights>(PRESETS[0].weights);
  const [required, setRequired] = useState<Criterion[]>([]);

  const reset = () => { setQuestion(''); setFound(null); setProfile(null); };
  const ask = () => {
    if (!question.trim()) return;
    const e = extract(question);
    setFound(e);
    setProfile(null);
    setWeights(PRESETS[0].weights);
    setRequired([...(e.mustKeepDoctor && e.doctor ? ['doctor' as const] : []), ...(e.mustKeepDaycare ? ['daycare' as const] : [])]);
    setAsked(n => n + 1);
  };

  const active = profile ? activeCriteria(profile) : [];
  const decision = profile && decide(PLANS, profile, weights, required);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 pb-20">
      <Header onReset={reset} />
      <main className="max-w-4xl mx-auto px-4 pt-10">
        {!found && <div className="text-center mb-8">
          <h1 className="text-4xl md:text-5xl font-extrabold mb-4 tracking-tight">From facts to <span className="text-primary">your decision</span></h1>
          <p className="text-lg text-slate-600 max-w-xl mx-auto">Ask a personal question. See the facts behind each option, and which one fits what matters to you.</p>
        </div>}
        <div className="mb-8">
          <QuestionInput question={question} setQuestion={setQuestion} onAsk={ask} />
          {!found && <button onClick={() => setQuestion(EXAMPLE)} className="mt-4 w-full text-left p-4 bg-white border border-slate-200 rounded-xl text-slate-700 hover:border-primary">
            <span className="block text-sm font-medium text-primary mb-1">Try this example</span>{EXAMPLE}
          </button>}
        </div>
        {found && !found.inDomain && <p className="bg-amber-50 border border-amber-200 rounded-xl p-5">This demo only answers questions about choosing health insurance. Try mentioning your insurance decision.</p>}
        {found?.inDomain && <Understanding key={asked} found={found} done={!!profile} onConfirm={setProfile} />}
        {profile && decision && <>
          <Evidence profile={profile} active={active} />
          <Recommendation {...{ decision, profile, active, weights, setWeights, required, setRequired }} />
          {decision.ranked.length > 1 && <Sensitivity ranked={decision.ranked} weights={weights} active={active} />}
          <p className="text-sm text-slate-600 text-center">Demo only. Plans, prices and network data are made up. Not insurance or medical advice.</p>
        </>}
      </main>
    </div>
  );
}

export default App;
