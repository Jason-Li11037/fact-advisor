import React, { useEffect, useRef, useState } from 'react';
import { Menu, Plus, TableProperties } from 'lucide-react';
import type { Ratings } from './types.ts';
import { initialState, profileOf, respond, setRatings, summary, type ChatState, type Reply } from './lib/chat.ts';
import { LABEL } from './lib/labels.ts';
import { useMedia, useRoute } from './lib/screen.ts';
import { load, newDecision, save, type Saved } from './lib/store.ts';
import { criteriaFor } from './lib/tools.ts';
import { Comparison } from './components/Comparison.tsx';
import { Conversation } from './components/Conversation.tsx';
import { Home } from './components/Home.tsx';
import { Sheet } from './components/Sheet.tsx';
import { Sidebar } from './components/Sidebar.tsx';
import { Sources } from './components/Sources.tsx';

const REPLY_DELAY = 500;
const comparisonIn = (s?: Saved, at = -1) => {
  const e = s?.entries[at];
  const r = e?.from === 'advisor' ? e.replies.find(x => x.kind === 'matrix') : undefined;
  return r?.kind === 'matrix' ? r.basis : undefined;
};

function App() {
  const [all, setAll] = useState<Saved[]>(load);
  const [route, go] = useRoute();
  const [busy, setBusy] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const [menu, setMenu] = useState(false);
  const roomy = useMedia('(min-width: 800px)'), wide = useMedia('(min-width: 1120px)');
  const [panel, setPanel] = useState(wide);
  /** An earlier comparison the person opened; otherwise the latest one is shown. */
  const [pinned, setPinned] = useState<number>();
  const timer = useRef<number>();

  const current = route.startsWith('d/') ? all.find(s => s.id === route.slice(2)) : undefined;
  useEffect(() => { save(all); }, [all]);
  useEffect(() => () => window.clearTimeout(timer.current), []);
  useEffect(() => { setPanel(wide); }, [wide]);
  useEffect(() => { setPinned(undefined); setMenu(false); if (!wide) setPanel(false); }, [route]);
  const title = current ? summary(current.state).title : route === 'sources' ? 'Sources and method' : '';
  useEffect(() => { document.title = title ? `${title} | Fact Advisor` : 'Fact Advisor'; }, [title]);

  const exchange = (to: Saved, text: string, turn: { state: ChatState; replies: Reply[] }) => {
    const next: Saved = { id: to.id, state: turn.state, entries: [...to.entries, { from: 'you', text, before: to.state }, { from: 'advisor', replies: turn.replies }] };
    setAll(a => [next, ...a.filter(s => s.id !== to.id)]);
    setPinned(undefined);
    setBusy(true);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setBusy(false), REPLY_DELAY);
  };
  const begin = (text: string) => { const s = newDecision(); exchange(s, text, respond(initialState, text)); go(`d/${s.id}`); };
  const send = (text: string) => { if (current && !busy) exchange(current, text, respond(current.state, text)); };
  const edit = (i: number, text: string) => {
    const e = current?.entries[i];
    if (!current || e?.from !== 'you' || busy) return;
    exchange({ ...current, state: e.before, entries: current.entries.slice(0, i) }, text, respond(e.before, text));
  };
  const rate = (r: Ratings) => {
    if (!current || busy) return;
    const said = criteriaFor(profileOf(current.state)).map(c => `${LABEL[c].toLowerCase()} ${r[c]}`).join(', ');
    exchange(current, said[0].toUpperCase() + said.slice(1), setRatings(current.state, r));
    if (!wide) setPanel(false);
  };
  const remove = (id: string) => { setAll(a => a.filter(s => s.id !== id)); if (current?.id === id) go(''); };

  const latest = current ? current.entries.reduce((at, _, i) => (comparisonIn(current, i) && !(busy && i === current.entries.length - 1) ? i : at), -1) : -1;
  const at = pinned ?? latest, basis = comparisonIn(current, at);
  const comparison = panel && current && basis && (
    <Comparison key={`${current.id}-${at}`} basis={basis} latest={at === latest} busy={busy} onApply={rate} onLatest={() => setPinned(undefined)} onClose={() => setPanel(false)} />
  );
  const sidebar = (onToggle: () => void, rail?: boolean) => <Sidebar saved={all} route={current || route === 'sources' ? route : ''} collapsed={rail} onToggle={onToggle} onGo={to => { go(to); setMenu(false); }} onDelete={remove} />;

  return (
    <div className="flex h-screen overflow-hidden text-[1.0625rem] leading-relaxed supports-[height:100dvh]:h-[100dvh]">
      {roomy ? <div className="flex-shrink-0 border-r border-line">{sidebar(() => setCollapsed(!collapsed), collapsed)}</div>
        : menu && <Sheet label="Menu" side="left" onClose={() => setMenu(false)}>{sidebar(() => setMenu(false))}</Sheet>}
      <main className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-16 flex-shrink-0 items-center gap-1 px-3 sm:px-5">
          {!roomy && <button className="icon-button" onClick={() => setMenu(true)} aria-label="Open menu"><Menu className="h-5 w-5" /></button>}
          <p className="min-w-0 flex-1 truncate px-1 font-semibold">{route === 'sources' ? '' : title || (roomy ? '' : 'Fact Advisor')}</p>
          {current && latest >= 0 && !(panel && wide) && <button className="button-plain gap-2" onClick={() => { setPinned(undefined); setPanel(true); }}><TableProperties className="h-5 w-5 text-accent" />Comparison</button>}
          {!roomy && (current || route === 'sources') && <button className="icon-button" onClick={() => go('')} aria-label="New decision"><Plus className="h-5 w-5" /></button>}
        </header>
        {route === 'sources' ? <Sources />
          : current ? <Conversation saved={current} busy={busy} openAt={comparison ? at : undefined} onSend={send} onEdit={edit} onRate={rate} onOpen={i => { setPinned(i === latest ? undefined : i); setPanel(true); }} />
          : <Home onSend={begin} />}
      </main>
      {comparison && (wide ? <aside className="w-[clamp(26rem,40vw,38rem)] flex-shrink-0 border-l border-line bg-canvas">{comparison}</aside>
        : <Sheet label="Plan comparison" side="right" onClose={() => setPanel(false)}>{comparison}</Sheet>)}
    </div>
  );
}

export default App;
