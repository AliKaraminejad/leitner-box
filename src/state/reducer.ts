import type { AppData, Deck, Flashcard } from '../types';
import {
  activeSession,
  applyAnswer,
  endSession,
  removeCardFromSession,
  startSession,
} from '../logic/session';

export type Action =
  | { type: 'deck/add'; deck: Deck }
  | { type: 'deck/rename'; id: string; name: string }
  | { type: 'deck/delete'; id: string }
  | { type: 'card/add'; card: Flashcard }
  | { type: 'card/update'; id: string; question: string; answer: string }
  | { type: 'card/delete'; id: string; now: number }
  | { type: 'cloze/replace'; noteId: string; cards: Flashcard[] }
  | { type: 'session/start'; deckId: string; timed: boolean; now: number }
  | {
      type: 'session/answer';
      correct: boolean;
      timedOut: boolean;
      expectedIndex: number;
      now: number;
    }
  | { type: 'session/end'; now: number }
  | { type: 'session/close' }
  | { type: 'settings/testMode'; value: boolean }
  | { type: 'data/set'; data: AppData };

export function reducer(data: AppData, action: Action): AppData {
  switch (action.type) {
    case 'deck/add':
      return { ...data, decks: [...data.decks, action.deck] };

    case 'deck/rename':
      return {
        ...data,
        decks: data.decks.map((d) => (d.id === action.id ? { ...d, name: action.name } : d)),
      };

    case 'deck/delete':
      return {
        ...data,
        decks: data.decks.filter((d) => d.id !== action.id),
        cards: data.cards.filter((c) => c.deckId !== action.id),
        session: data.session?.deckId === action.id ? null : data.session,
      };

    case 'card/add':
      return { ...data, cards: [...data.cards, action.card] };

    case 'card/update':
      return {
        ...data,
        cards: data.cards.map((c) =>
          c.id === action.id ? { ...c, question: action.question, answer: action.answer } : c,
        ),
      };

    case 'card/delete': {
      const active = activeSession(data.session);
      return {
        ...data,
        cards: data.cards.filter((c) => c.id !== action.id),
        session: active ? removeCardFromSession(active, action.id, action.now) : data.session,
      };
    }

    case 'cloze/replace':
      return {
        ...data,
        cards: [...data.cards.filter((c) => c.cloze?.noteId !== action.noteId), ...action.cards],
      };

    case 'session/start': {
      if (activeSession(data.session) !== null) return data;
      const session = startSession(data.cards, action.deckId, action.now, action.timed);
      return session === null ? data : { ...data, session };
    }

    case 'session/answer': {
      const active = activeSession(data.session);
      if (active === null || active.index !== action.expectedIndex) return data;
      const result = applyAnswer(active, data.cards, {
        correct: action.correct,
        timedOut: action.timedOut,
        now: action.now,
        testMode: data.settings.testMode,
      });
      return { ...data, cards: result.cards, session: result.session };
    }

    case 'session/end':
      return data.session === null ? data : { ...data, session: endSession(data.session, action.now) };

    case 'session/close':
      return { ...data, session: null };

    case 'settings/testMode':
      return { ...data, settings: { ...data.settings, testMode: action.value } };

    case 'data/set':
      return action.data;
  }
}
