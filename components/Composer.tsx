import React, { useState } from 'react';
import { ArrowUp } from 'lucide-react';

interface Props { suggestions: string[]; busy: boolean; onSend: (text: string) => void }

export const Composer: React.FC<Props> = ({ suggestions, busy, onSend }) => {
  const [text, setText] = useState('');
  const send = () => {
    if (!text.trim() || busy) return;
    onSend(text.trim());
    setText('');
  };
  return (
    <div className="bg-white border-t border-slate-200 flex-shrink-0">
      <div className="max-w-4xl mx-auto px-4 py-3">
        {suggestions.length > 0 && <div className="flex sm:flex-wrap gap-2 mb-3 overflow-x-auto [scrollbar-width:none]">{suggestions.map(s => (
          <button key={s} disabled={busy} onClick={() => onSend(s)}
            className="flex-shrink-0 px-3.5 py-1.5 rounded-full border border-blue-300 text-blue-800 hover:bg-blue-50 disabled:opacity-50">{s}</button>
        ))}</div>}
        <form className="flex items-end gap-2 rounded-2xl border border-slate-300 p-2 focus-within:ring-2 focus-within:ring-primary" onSubmit={e => { e.preventDefault(); send(); }}>
          <textarea aria-label="Your message" rows={text.length > 80 ? 3 : 1} value={text} placeholder="Type your message" onChange={e => setText(e.target.value)}
            onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) { e.preventDefault(); send(); } }}
            className="flex-1 min-w-0 px-2 py-1.5 resize-none focus:outline-none placeholder:text-slate-500" />
          <button aria-label="Send" disabled={!text.trim() || busy} className="p-2 rounded-xl bg-primary text-white hover:bg-blue-700 disabled:bg-slate-200 disabled:text-slate-500"><ArrowUp className="w-5 h-5" /></button>
        </form>
        <p className="text-xs text-slate-600 mt-2 text-center">Plan names are real. Coverage values are illustrative. This is not insurance or medical advice.</p>
      </div>
    </div>
  );
};
