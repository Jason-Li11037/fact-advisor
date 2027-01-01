import React, { useState } from 'react';
import { BookOpen, PanelLeft, Plus, Trash2 } from 'lucide-react';
import { summary } from '../lib/chat.ts';
import type { Saved } from '../lib/store.ts';
import { Mark } from './Mark.tsx';

interface Props {
  saved: Saved[]; route: string; collapsed?: boolean;
  onToggle: () => void; onGo: (to: string) => void; onDelete: (id: string) => void;
}

export const Sidebar: React.FC<Props> = ({ saved, route, collapsed, onToggle, onGo, onDelete }) => {
  const [deleting, setDeleting] = useState<string>();
  const item = (to: string, icon: React.ReactNode, label: string) => (
    <button onClick={() => onGo(to)} title={collapsed ? label : undefined} aria-label={label} aria-current={route === to ? 'page' : undefined}
      className={`flex min-h-10 w-full items-center gap-3 rounded-lg px-2.5 text-left hover:bg-hover ${route === to ? 'bg-hover font-semibold' : ''}`}>
      {icon}{!collapsed && label}
    </button>
  );
  return (
    <nav aria-label="Main" className={`flex h-full flex-col bg-rail ${collapsed ? 'w-[3.75rem]' : 'w-72 max-w-full'}`}>
      <div className={`flex h-16 items-center ${collapsed ? 'justify-center' : 'justify-between pl-4 pr-2.5'}`}>
        {!collapsed && <span className="flex items-center gap-2.5 text-lg font-bold"><Mark />Fact Advisor</span>}
        <button className="icon-button" onClick={onToggle} aria-label={collapsed ? 'Open sidebar' : 'Close sidebar'}><PanelLeft className="h-5 w-5" /></button>
      </div>
      <div className="px-2.5">{item('', <Plus className="h-5 w-5 flex-shrink-0 text-accent" />, 'New decision')}</div>
      <div className="scroll mt-5 min-h-0 flex-1 overflow-y-auto px-2.5">
        {!collapsed && <>
          <h2 className="px-2.5 pb-1.5 text-sm text-muted">Your decisions</h2>
          {!saved.length && <p className="px-2.5 text-sm text-muted">Nothing here yet. Decisions you start are kept in this browser only.</p>}
          <ul className="space-y-0.5">{saved.map(s => {
            const { title, status } = summary(s.state), here = route === `d/${s.id}`;
            return deleting === s.id
              ? <li key={s.id} className="rounded-lg bg-hover p-2.5">
                  <p className="mb-2">Delete this decision?</p>
                  <button autoFocus className="button-main mr-1" onClick={() => { setDeleting(undefined); onDelete(s.id); }}>Delete</button>
                  <button className="button-plain" onClick={() => setDeleting(undefined)}>Keep</button>
                </li>
              : <li key={s.id} className={`group flex items-center rounded-lg hover:bg-hover ${here ? 'bg-hover' : ''}`}>
                  <button onClick={() => onGo(`d/${s.id}`)} aria-current={here ? 'page' : undefined} className="min-w-0 flex-1 rounded-lg py-2 pl-2.5 text-left">
                    <span className={`block truncate ${here ? 'font-semibold' : ''}`}>{title}</span>
                    <span className="block truncate text-sm text-muted">{status}</span>
                  </button>
                  <button onClick={() => setDeleting(s.id)} aria-label={`Delete ${title}`} className="icon-button opacity-0 focus-visible:opacity-100 group-hover:opacity-100 [@media(hover:none)]:opacity-100"><Trash2 className="h-4 w-4" /></button>
                </li>;
          })}</ul>
        </>}
      </div>
      <div className="p-2.5">{item('sources', <BookOpen className="h-5 w-5 flex-shrink-0 text-muted" />, 'Sources and method')}</div>
    </nav>
  );
};
