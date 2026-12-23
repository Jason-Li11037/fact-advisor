import React from 'react';
import { ArrowRight } from 'lucide-react';

interface Props { question: string; setQuestion: (v: string) => void; onAsk: () => void }

export const QuestionInput: React.FC<Props> = ({ question, setQuestion, onAsk }) => (
  <form
    className="bg-white rounded-xl shadow-lg ring-1 ring-slate-900/5 overflow-hidden focus-within:ring-2 focus-within:ring-primary"
    onSubmit={e => { e.preventDefault(); onAsk(); }}
  >
    <textarea
      aria-label="Your question"
      value={question}
      onChange={e => setQuestion(e.target.value)}
      onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) { e.preventDefault(); onAsk(); } }}
      placeholder="Tell us about yourself and what you need to decide"
      className="w-full p-5 text-lg text-slate-900 placeholder:text-slate-500 focus:outline-none resize-none min-h-[130px]"
    />
    <div className="flex justify-end px-5 pb-5">
      <button disabled={!question.trim()} className="flex items-center gap-2 px-6 py-2.5 rounded-lg font-medium bg-primary text-white hover:bg-blue-700 disabled:bg-slate-200 disabled:text-slate-500">
        Get advice <ArrowRight className="w-5 h-5" />
      </button>
    </div>
  </form>
);
