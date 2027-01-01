import { initialState, type ChatState, type Reply } from './chat.ts';

/** `before` is the state the message was sent from, so a message can be edited and sent again. */
export type Entry = { from: 'you'; text: string; before: ChatState } | { from: 'advisor'; replies: Reply[] };
export interface Saved { id: string; state: ChatState; entries: Entry[] }

const KEY = 'fact-advisor:decisions:1';

export const newDecision = (): Saved => ({ id: Date.now().toString(36), state: initialState, entries: [] });

/** Decisions stay in this browser. Storage can be blocked or full; the page still works without it. */
export function load(): Saved[] {
  try { return JSON.parse(localStorage.getItem(KEY) ?? '[]'); } catch { return []; }
}
export function save(all: Saved[]) {
  try { localStorage.setItem(KEY, JSON.stringify(all)); } catch { /* keep going without saving */ }
}
