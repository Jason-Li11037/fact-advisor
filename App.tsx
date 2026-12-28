import React, { useEffect, useRef, useState } from 'react';
import { Scale } from 'lucide-react';
import type { Ratings } from './types.ts';
import { GREETING, QUESTION, initialState, profileOf, respond, setRatings, suggestions, type ChatState, type Reply } from './lib/chat.ts';
import { LABEL } from './lib/labels.ts';
import { criteriaFor } from './lib/tools.ts';
import { Header } from './components/Header.tsx';
import { Composer } from './components/Composer.tsx';
import { Template } from './components/Template.tsx';
import { PlanList } from './components/PlanList.tsx';
import { RatingSliders } from './components/RatingSliders.tsx';
import { Matrix } from './components/Matrix.tsx';
import { Advice } from './components/Advice.tsx';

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
  const applyRatings = (r: Ratings) => {
    const said = criteriaFor(profileOf(state)).map(c => `${LABEL[c].toLowerCase()} ${r[c]}`).join(', ');
    exchange(said[0].toUpperCase() + said.slice(1), setRatings(state, r));
  };
  const reset = () => { window.clearTimeout(timer.current); setBusy(false); setEntries([]); setState(initialState); };

  const lastYou = entries.map(e => e.from).lastIndexOf('you');
  const show = (r: Reply, isLatest: boolean) => {
    switch (r.kind) {
      case 'text': return <p>{r.text}</p>;
      case 'template': return <Template mentioned={r.mentioned} />;
      case 'plans': return <PlanList profile={r.profile} />;
      case 'ratings': return <RatingSliders basis={r.basis} disabled={busy || !isLatest} onApply={applyRatings} />;
      case 'matrix': return <Matrix basis={r.basis} />;
      case 'advice': return <Advice basis={r.basis} />;
    }
  };

  return (
    <div className="h-screen supports-[height:100dvh]:h-[100dvh] flex flex-col bg-slate-50 text-slate-900">
      <Header onReset={reset} />
      <main className="flex-1 overflow-y-auto">
        <div className="max-w-4xl mx-auto px-4 py-6 space-y-6" role="log" aria-label="Conversation">
          <FromAdvisor>
            <Bubble><p>{GREETING}</p></Bubble>
            {!entries.length && <button onClick={() => send(QUESTION)} className="text-left px-4 py-3 border border-blue-300 rounded-2xl text-blue-900 hover:bg-blue-50">{QUESTION}</button>}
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
