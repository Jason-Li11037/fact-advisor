import React, { useEffect, useRef, useState } from 'react';
import { ArrowUp, Check, CornerDownLeft } from 'lucide-react';
import type { Prompt } from '../lib/chat.ts';
import { MEDICATIONS, lookUp } from '../lib/lookup.ts';

interface Props { prompt?: Prompt; placeholder?: string; busy?: boolean; large?: boolean; onSend: (text: string) => void }

const HINT: Record<Prompt['field'], string> = {
  zip: 'ZIP code or town', coverage: 'Or type your answer', pace: 'Or type your answer', doctor: 'Name and town of the office', center: 'Name of the center',
  medications: 'Add another medication and its dose', confirm: 'Or type your answer', constraints: 'Or type your answer',
};

/** The message box. It changes with the question: choices, a directory lookup, or a list of medications. */
export const Composer: React.FC<Props> = ({ prompt, placeholder = 'Ask a follow-up question', busy, large, onSend }) => {
  const [text, setText] = useState('');
  const [picked, setPicked] = useState<string[]>([]);
  const box = useRef<HTMLTextAreaElement>(null);
  const field = prompt?.field;
  useEffect(() => { setText(''); setPicked([]); }, [field]);
  // Keep typing possible without a click, but do not open the keyboard on a phone.
  useEffect(() => { if (!busy && matchMedia('(pointer: fine)').matches) box.current?.focus({ preventScroll: true }); }, [busy, field]);
  useEffect(() => { const b = box.current!; b.style.height = 'auto'; b.style.height = `${Math.min(b.scrollHeight, 200)}px`; }, [text]);

  const matches = prompt ? lookUp(prompt.field, text) : [];
  // A town name that matches one ZIP code is as good as the code itself.
  const message = field === 'zip' && matches.length === 1 ? matches[0].send : [...picked, text.trim()].filter(Boolean).join(', ');
  const send = (t: string) => { if (t && !busy) { setText(''); setPicked([]); onSend(t); } };
  const row = 'flex min-h-11 w-full items-center gap-3 rounded-lg px-3 py-2 text-left hover:bg-hover';

  return (
    <div className={`rounded-2xl border border-edge bg-raised shadow-[0_2px_12px_rgb(0_0_0/0.06)] focus-within:border-accent ${busy ? 'opacity-70' : ''}`}>
      {prompt && !busy && <div className="arrive border-b border-line p-2">
        {prompt.total && <div className="flex items-center gap-3 px-3 pb-1.5 pt-1 text-sm text-muted">
          <span>Question {prompt.step} of {prompt.total}</span>
          <span className="flex flex-1 gap-1" aria-hidden="true">{Array.from({ length: prompt.total }, (_, i) => <i key={i} className={`h-1 flex-1 rounded-full ${i < prompt.step! ? 'bg-accent' : 'bg-line'}`} />)}</span>
        </div>}
        {prompt.options.map(o => <button key={o} className={`${row} group`} onClick={() => send(o)}><span className="flex-1">{o}</span><CornerDownLeft className="h-4 w-4 text-muted opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100" /></button>)}
        {matches.length > 0 && <div className="scroll max-h-56 overflow-y-auto">{matches.map(m => (
          <button key={m.label} className={row} onClick={() => send(m.send)}><span className="font-semibold">{m.label}</span><span className="text-muted">{m.detail}</span></button>
        ))}</div>}
        {field === 'zip' && !matches.length && <p className="px-3 py-1.5 text-muted">{text.trim().length < 2 ? 'Start typing, for example 07940 or Madison.' : 'No match in Morris County, New Jersey.'}</p>}
        {(field === 'doctor' || field === 'center') && !matches.length && <p className="px-3 py-1.5 text-muted">No match in the directory. You can still send the name, and I will mark it as unverified.</p>}
        {field === 'medications' && <div className="flex flex-wrap gap-2 px-2 py-1.5">
          {MEDICATIONS.map(m => {
            const on = picked.includes(m);
            return <button key={m} aria-pressed={on} onClick={() => setPicked(on ? picked.filter(x => x !== m) : [...picked, m])}
              className={`inline-flex min-h-10 items-center gap-1.5 rounded-full border px-3.5 ${on ? 'border-accent bg-soft font-semibold' : 'border-edge hover:bg-hover'}`}>{on && <Check className="h-4 w-4 text-accent" />}{m}</button>;
          })}
          <button onClick={() => send('I take none')} className="min-h-10 rounded-full px-3.5 text-muted underline underline-offset-4 hover:text-ink">I take none</button>
        </div>}
      </div>}
      <form className="flex items-end gap-2 p-2" onSubmit={e => { e.preventDefault(); send(message); }}>
        <textarea ref={box} aria-label="Your message" rows={large ? 2 : 1} value={text} placeholder={prompt ? HINT[prompt.field] : placeholder} onChange={e => setText(e.target.value)}
          onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) { e.preventDefault(); send(message); } }}
          className="scroll min-w-0 flex-1 resize-none bg-transparent px-3 py-2 leading-6 placeholder:text-muted focus:outline-none" />
        <button aria-label="Send" disabled={!message || busy} className="inline-flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl bg-accent text-on-accent hover:bg-accent-hover disabled:bg-sunken disabled:text-muted"><ArrowUp className="h-5 w-5" /></button>
      </form>
    </div>
  );
};
