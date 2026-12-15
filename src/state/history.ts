import { activeSession, currentCardId } from '../logic/session';
import type { AppData, Flashcard, StudySession } from '../types';

export interface Snapshot {
  session: StudySession;
  card: Flashcard | null;
}

export interface HistoryEntry {
  before: Snapshot;
  after: Snapshot;
}

export interface History {
  undo: HistoryEntry[];
  redo: HistoryEntry[];
}

export const EMPTY_HISTORY: History = { undo: [], redo: [] };

function findCard(data: AppData, id: string): Flashcard | null {
  return data.cards.find((c) => c.id === id) ?? null;
}

export function recordAnswer(history: History, before: AppData, after: AppData): History {
  const previous = before.session;
  const next = after.session;
  if (previous === null || next === null || previous.timed || next.finishedAt !== null) {
    return EMPTY_HISTORY;
  }
  const id = currentCardId(previous);
  if (id === null) return EMPTY_HISTORY;
  const entry: HistoryEntry = {
    before: { session: previous, card: findCard(before, id) },
    after: { session: next, card: findCard(after, id) },
  };
  return { undo: [...history.undo, entry], redo: [] };
}

function applySnapshot(data: AppData, snapshot: Snapshot): AppData {
  const restored = snapshot.card;
  const cards = restored ? data.cards.map((c) => (c.id === restored.id ? restored : c)) : data.cards;
  return { ...data, cards, session: snapshot.session };
}

export function undoAnswer(data: AppData, history: History): { data: AppData; history: History } | null {
  const entry = history.undo[history.undo.length - 1];
  if (!entry || activeSession(data.session) === null) return null;
  return {
    data: applySnapshot(data, entry.before),
    history: { undo: history.undo.slice(0, -1), redo: [...history.redo, entry] },
  };
}

export function redoAnswer(data: AppData, history: History): { data: AppData; history: History } | null {
  const entry = history.redo[history.redo.length - 1];
  if (!entry || activeSession(data.session) === null) return null;
  return {
    data: applySnapshot(data, entry.after),
    history: { undo: [...history.undo, entry], redo: history.redo.slice(0, -1) },
  };
}
