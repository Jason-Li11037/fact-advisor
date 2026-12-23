import React, { useEffect, useRef, useState } from 'react';
import { Scale } from 'lucide-react';
import type { Weights } from './types.ts';
import { EXAMPLE, GREETING, initialState, respond, setWeights, suggestions, type ChatState, type Reply } from './lib/chat.ts';
import { activeCriteria, normalize } from './lib/decision.ts';
import { LABEL, pct } from './lib/labels.ts';
import { Header } from './components/Header.tsx';
import { Composer } from './components/Composer.tsx';
import { Understood } from './components/Understood.tsx';
import { Eligibility, PlanTable } from './components/Evidence.tsx';
import { Recommendation } from './components/Recommendation.tsx';
import { Sensitivity } from './components/Sensitivity.tsx';
import { WeightSliders } from './components/WeightSliders.tsx';

type Entry = { from: 'you'; text: string } | { from: 'advisor'; replies: Reply[] };
const REPLY_DELAY = 450;

const FromAdvisor: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div className="flex gap-3">
    <span className="hidden sm:flex flex-shrink-0 w-8 h-8 mt-1 rounded-full bg-primary text-white items-center justify-center"><Scale className="w-4 h-4" /></span>
    <div className="min-w-0 flex-1 flex flex-col items-start gap-3">{children}</div>
  </div>
);
const Bubble: React.FC<{ wide?: boolean; children: React.ReactNode }> = ({ wide, children }) => (
  <div className={`bg-white border border-slate-200 rounded-2xl rounded-tl-md px-4 py-3 max-w-full ${wide ? 'w-full' : ''}`}>{children}</div>
);

function App() {
  const [state, setState] = useState<ChatState>(initialState);
  const [entries, setEntries] = useState<Entry[]>([]);
  const [busy, setBusy] = useState(false);
  const timer = useRef<number>();
  const lastQuestion = useRef<HTMLDivElement>(null);

  useEffect(() => () => window.clearTimeout(timer.current), []);
  // Keep the latest question at the top so a long answer is read from its start.
  useEffect(() => { lastQuestion.current?.scrollIntoView({ block: 'start' }); }, [entries]);

  const exchange = (text: string, turn: { state: ChatState; replies: Reply[] }) => {
    setEntries(e => [...e, { from: 'you', text }]);
    setBusy(true);
    timer.current = window.setTimeout(() => {
      setEntries(e => [...e, { from: 'advisor', replies: turn.replies }]);
      setState(turn.state);
      setBusy(false);
    }, REPLY_DELAY);
  };
  const send = (text: string) => { if (!busy) exchange(text, respond(state, text)); };
  const applyWeights = (w: Weights) => {
    const active = activeCriteria(setWeights(state, w).state.facts as Parameters<typeof activeCriteria>[0]);
    const share = normalize(w, active);
    exchange(`My priorities: ${active.map(c => `${LABEL[c].toLowerCase()} ${pct(share[c])}`).join(', ')}`, setWeights(state, w));
  };
  const reset = () => { window.clearTimeout(timer.current); setBusy(false); setEntries([]); setState(initialState); };

  const lastYou = entries.map(e => e.from).lastIndexOf('you');
  const show = (r: Reply, isLatest: boolean) => {
    switch (r.kind) {
      case 'text': return <p>{r.text}</p>;
      case 'understood': return <Understood found={r.found} />;
      case 'eligibility': return <Eligibility profile={r.profile} />;
      case 'plans': return <PlanTable profile={r.profile} />;
      case 'recommendation': return <Recommendation basis={r.basis} />;
      case 'sensitivity': return <Sensitivity basis={r.basis} />;
      case 'weights': return <WeightSliders basis={r.basis} disabled={busy || !isLatest} onApply={applyWeights} />;
    }
  };

  return (
    <div className="h-screen supports-[height:100dvh]:h-[100dvh] flex flex-col bg-slate-50 text-slate-900">
      <Header onReset={reset} />
      <main className="flex-1 overflow-y-auto">
        <div className="max-w-3xl mx-auto px-4 py-6 space-y-6" role="log" aria-label="Conversation">
          <FromAdvisor>
            <Bubble><p>{GREETING}</p></Bubble>
            {!entries.length && <button onClick={() => send(EXAMPLE)} className="text-left px-4 py-3 border border-blue-300 rounded-2xl text-blue-900 hover:bg-blue-50">{EXAMPLE}</button>}
          </FromAdvisor>
          {entries.map((e, i) => e.from === 'you'
            ? <div key={i} ref={i === lastYou ? lastQuestion : undefined} className="flex justify-end scroll-mt-6">
                <p className="bg-primary text-white rounded-2xl rounded-br-md px-4 py-3 max-w-[85%] whitespace-pre-wrap break-words">{e.text}</p>
              </div>
            : <FromAdvisor key={i}>{e.replies.map((r, k) => <Bubble key={k} wide={r.kind !== 'text'}>{show(r, i === entries.length - 1)}</Bubble>)}</FromAdvisor>)}
          {busy && <FromAdvisor><Bubble><span className="text-slate-600">Checking…</span></Bubble></FromAdvisor>}
        </div>
      </main>
      <Composer suggestions={suggestions(state)} busy={busy} onSend={send} />
    </div>
  );
}

export default App;
