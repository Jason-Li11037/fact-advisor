import React, { useEffect, useRef, useState } from 'react';
import { ChevronRight, Pencil, TableProperties } from 'lucide-react';
import type { Ratings } from '../types.ts';
import { decideFor, explain, followUps, promptFor, type Basis, type Reply } from '../lib/chat.ts';
import type { Saved } from '../lib/store.ts';
import { scoreText } from '../lib/labels.ts';
import { Composer } from './Composer.tsx';
import { PlanList } from './PlanList.tsx';
import { RatingSliders } from './RatingSliders.tsx';
import { Template } from './Template.tsx';

const Question: React.FC<{ text: string; locked: boolean; onEdit: (text: string) => void }> = ({ text, locked, onEdit }) => {
  const [draft, setDraft] = useState<string>();
  if (draft !== undefined) return (
    <form className="w-full rounded-2xl bg-sunken p-3" onSubmit={e => { e.preventDefault(); if (draft.trim()) { setDraft(undefined); onEdit(draft.trim()); } }}>
      <textarea autoFocus onFocus={e => e.target.setSelectionRange(draft.length, draft.length)} aria-label="Edit your message" rows={Math.min(5, Math.ceil(draft.length / 60) + 1)} value={draft} onChange={e => setDraft(e.target.value)}
        onKeyDown={e => { if (e.key === 'Escape') setDraft(undefined); }} className="w-full resize-none rounded-lg border border-edge bg-raised px-3 py-2 focus:border-accent focus:outline-none" />
      <div className="mt-2 flex flex-wrap items-center justify-end gap-1"><span className="mr-auto text-sm text-muted">Everything after this message is replaced.</span>
        <button type="button" className="button-plain" onClick={() => setDraft(undefined)}>Cancel</button><button className="button-main" disabled={!draft.trim()}>Send again</button></div>
    </form>
  );
  return (
    <div className="group flex max-w-[88%] items-center gap-1">
      <button aria-label="Edit this message" disabled={locked} onClick={() => setDraft(text)} className="icon-button opacity-0 focus-visible:opacity-100 group-hover:opacity-100 [@media(hover:none)]:opacity-100"><Pencil className="h-4 w-4" /></button>
      <p className="min-w-0 whitespace-pre-wrap break-words rounded-2xl bg-sunken px-4 py-2.5">{text}</p>
    </div>
  );
};

const Advice: React.FC<{ basis: Basis }> = ({ basis }) => {
  const { headline, body } = explain(basis);
  return <>
    <p className="text-balance text-2xl font-semibold leading-snug">{headline}</p>
    <p className="mt-2">{body}</p>
    <p className="mt-3">Please confirm with the plan which services and doctors are in its network before you enroll.</p>
  </>;
};

const MatrixCard: React.FC<{ basis: Basis; open: boolean; onOpen: () => void }> = ({ basis, open, onOpen }) => {
  const d = decideFor(basis), top = d.ranked.slice(0, 3);
  return (
    <button onClick={onOpen} aria-pressed={open} className={`flex w-full items-center gap-4 rounded-xl border px-4 py-3 text-left hover:bg-sunken ${open ? 'border-accent' : 'border-edge'}`}>
      <TableProperties className="h-6 w-6 flex-shrink-0 text-accent" />
      <span className="min-w-0 flex-1"><span className="block font-semibold">Plan comparison</span>
        <span className="block text-sm text-muted">{top.length ? top.map(r => `${r.plan.short} ${scoreText(r)}`).join(', ') : 'Every plan was removed'}</span></span>
      <ChevronRight className="h-5 w-5 flex-shrink-0 text-muted" />
    </button>
  );
};

interface Props {
  saved: Saved; busy: boolean;
  /** Index of the entry whose comparison is open beside the conversation. */
  openAt?: number;
  onSend: (text: string) => void; onEdit: (index: number, text: string) => void; onRate: (r: Ratings) => void; onOpen: (index: number) => void;
}

export const Conversation: React.FC<Props> = ({ saved, busy, openAt, onSend, onEdit, onRate, onOpen }) => {
  // The reply is already saved; it is only held back while "Checking" shows.
  const entries = busy ? saved.entries.slice(0, -1) : saved.entries;
  const lastYou = entries.map(e => e.from).lastIndexOf('you');
  const lastQuestion = useRef<HTMLDivElement>(null);
  // Keep the latest question at the top so a long answer is read from its start.
  useEffect(() => { lastQuestion.current?.scrollIntoView({ block: 'start' }); }, [entries.length, saved.id]);

  const show = (r: Reply, i: number) => {
    switch (r.kind) {
      case 'text': return <p>{r.text}</p>;
      case 'template': return <Template mentioned={r.mentioned} />;
      case 'plans': return <PlanList profile={r.profile} />;
      case 'ratings': return <RatingSliders basis={r.basis} disabled={busy || i !== entries.length - 1} onApply={onRate} onSkip={saved.state.stage === 'ratings' ? () => onSend('I have no preference') : undefined} />;
      case 'advice': return <Advice basis={r.basis} />;
      case 'matrix': return <MatrixCard basis={r.basis} open={openAt === i} onOpen={() => onOpen(i)} />;
    }
  };
  const asked = entries[lastYou];
  const next = busy ? [] : followUps(saved.state).filter(s => asked?.from !== 'you' || s !== asked.text);
  return <>
    <div className="scroll min-h-0 flex-1 overflow-y-auto border-t border-line [scrollbar-gutter:stable]">
      <div role="log" aria-label="Conversation" className="mx-auto max-w-[44rem] space-y-7 px-4 pb-10 pt-4 sm:px-6">
        {entries.map((e, i) => e.from === 'you'
          ? <div key={i} ref={i === lastYou ? lastQuestion : undefined} className="flex scroll-mt-4 justify-end"><Question text={e.text} locked={busy} onEdit={t => onEdit(i, t)} /></div>
          : <div key={i} className="arrive space-y-5">{e.replies.map((r, k) => <div key={k}>{show(r, i)}</div>)}</div>)}
        {busy && <p className="checking flex h-6 w-6 flex-col justify-center gap-1" role="status"><span className="h-1 w-6 origin-left rounded-full bg-accent" /><span className="h-1 w-4 origin-left rounded-full bg-accent" /><span className="h-1 w-2.5 origin-left rounded-full bg-accent" /><b className="sr-only">Checking</b></p>}
        {next.length > 0 && <div className="arrive flex flex-wrap gap-2">{next.map(s => <button key={s} onClick={() => onSend(s)} className="min-h-10 rounded-full border border-edge px-4 py-1.5 text-left hover:bg-sunken">{s}</button>)}</div>}
      </div>
    </div>
    {/* Reserves the same space for a scrollbar as the conversation, so both line up. */}
    <div className="scroll flex-shrink-0 overflow-y-hidden [scrollbar-gutter:stable]"><div className="mx-auto max-w-[44rem] px-4 sm:px-6">
      <Composer key={saved.id} prompt={promptFor(saved.state)} placeholder={saved.state.stage === 'ratings' ? 'Or type your ratings in the same order' : undefined} busy={busy} onSend={onSend} />
      <p className="py-2 text-center text-sm text-muted">Coverage values are illustrative. This is not insurance or medical advice.</p>
    </div></div>
  </>;
};
